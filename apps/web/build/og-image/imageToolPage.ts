// Page logic of the image tool, kept apart from the canvas drawing (drawImages.ts) so it can be tested in jsdom:
// when to draw, when saving is allowed, and what the status line says.
import { parseSiteUrl } from '../../src/lib/parseEnvUrl';

export type ImageToolElements = {
  siteInput: HTMLInputElement;
  saveButton: HTMLButtonElement;
  status: HTMLElement;
};

export type ImageToolActions = {
  /** Draws every image for the (checked) site URL. */
  draw: (siteUrl: string) => Promise<void>;
  /** Sends every drawn image to the dev server, which writes them into public/; one message per file. */
  upload: () => Promise<string[]>;
};

export function getImageToolElements(root: ParentNode): ImageToolElements {
  const siteInput = root.querySelector<HTMLInputElement>('#site-url');
  const saveButton = root.querySelector<HTMLButtonElement>('#save');
  const status = root.querySelector<HTMLElement>('#status');
  if (siteInput === null || saveButton === null || status === null) {
    throw new Error('The image tool page is missing #site-url, #save or #status');
  }
  return { siteInput, saveButton, status };
}

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

/**
 * Draws when the site URL changes and saves on click. Saving is refused unless the last drawing finished without
 * error, so a failed or half-done drawing (e.g. VITE_SITE_URL missing, avatar not loaded) never replaces the files
 * in public/. The URL field and the Save button are disabled while drawing or saving.
 */
export function mountImageTool(
  { siteInput, saveButton, status }: ImageToolElements,
  { draw, upload }: ImageToolActions,
): { render: () => Promise<boolean> } {
  let hasDrawn = false;
  let isBusy = false;
  let lastError = 'the images have not been drawn yet.';

  function setBusy(value: boolean): void {
    isBusy = value;
    siteInput.disabled = value;
    saveButton.disabled = value;
  }

  async function render(): Promise<boolean> {
    if (isBusy) {
      return false;
    }
    setBusy(true);
    hasDrawn = false;
    status.textContent = 'Drawing…';
    try {
      await draw(parseSiteUrl(siteInput.value));
      hasDrawn = true;
      status.textContent = 'Done. Check the images, then save them to public/ or download them.';
    } catch (error) {
      lastError = messageOf(error);
      status.textContent = lastError;
    } finally {
      setBusy(false);
    }
    return hasDrawn;
  }

  async function save(): Promise<void> {
    if (isBusy) {
      return;
    }
    if (!hasDrawn) {
      status.textContent = `Nothing saved: ${lastError} Fix it, then redraw (change the site URL) before saving.`;
      return;
    }
    setBusy(true);
    status.textContent = 'Saving…';
    try {
      status.textContent = (await upload()).join(' · ');
    } catch (error) {
      status.textContent = messageOf(error);
    } finally {
      setBusy(false);
    }
  }

  function handleSiteUrlChange(): void {
    void render();
  }

  function handleSaveClick(): void {
    void save();
  }

  siteInput.addEventListener('change', handleSiteUrlChange);
  saveButton.addEventListener('click', handleSaveClick);
  return { render };
}
