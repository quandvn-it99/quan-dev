import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getImageToolElements, mountImageTool } from './imageToolPage';

// Same controls as build/og-image/index.html.
function renderPage(siteUrl: string) {
  document.body.innerHTML = `
    <label>Site URL <input id="site-url" /></label>
    <button id="save" type="button">Save all</button>
    <p id="status" role="status"></p>
  `;
  const elements = getImageToolElements(document);
  elements.siteInput.value = siteUrl;
  const draw = vi.fn<(siteUrl: string) => Promise<void>>().mockResolvedValue(undefined);
  const upload = vi
    .fn<() => Promise<string[]>>()
    .mockResolvedValue(['Saved og-image.jpg', 'Saved icon-192.png']);
  return { elements, draw, upload };
}

describe('mountImageTool', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('does not save anything when VITE_SITE_URL is missing', async () => {
    const user = userEvent.setup();
    const { elements, draw, upload } = renderPage('');
    const tool = mountImageTool(elements, { draw, upload });

    expect(await tool.render()).toBe(false);
    expect(draw).not.toHaveBeenCalled();
    expect(screen.getByRole('status')).toHaveTextContent(/VITE_SITE_URL is not set/);

    await user.click(screen.getByRole('button', { name: 'Save all' }));

    expect(upload).not.toHaveBeenCalled();
    expect(screen.getByRole('status')).toHaveTextContent(
      /^Nothing saved: VITE_SITE_URL is not set/,
    );
  });

  it('does not save after a drawing that failed half-way', async () => {
    const user = userEvent.setup();
    const { elements, draw, upload } = renderPage('https://site.example.test');
    draw.mockRejectedValueOnce(new Error('Could not load image /images/avatar.webp'));
    const tool = mountImageTool(elements, { draw, upload });

    expect(await tool.render()).toBe(false);
    await user.click(screen.getByRole('button', { name: 'Save all' }));

    expect(upload).not.toHaveBeenCalled();
    expect(screen.getByRole('status')).toHaveTextContent(
      'Nothing saved: Could not load image /images/avatar.webp',
    );
  });

  it('disables the URL field and Save while drawing', async () => {
    const user = userEvent.setup();
    const { elements, draw, upload } = renderPage('https://site.example.test');
    let finishDrawing: (value: undefined) => void = () => {
      throw new Error('draw() was not called');
    };
    draw.mockReturnValueOnce(
      new Promise((resolve) => {
        finishDrawing = resolve;
      }),
    );
    const tool = mountImageTool(elements, { draw, upload });

    const drawing = tool.render();
    const saveButton = screen.getByRole('button', { name: 'Save all' });

    expect(saveButton).toBeDisabled();
    expect(screen.getByRole('textbox', { name: 'Site URL' })).toBeDisabled();
    await user.click(saveButton);
    expect(upload).not.toHaveBeenCalled();

    finishDrawing(undefined);
    expect(await drawing).toBe(true);
    expect(saveButton).toBeEnabled();
  });

  it('draws with the normalized site URL and saves after a successful drawing', async () => {
    const user = userEvent.setup();
    const { elements, draw, upload } = renderPage('https://site.example.test');
    const tool = mountImageTool(elements, { draw, upload });

    expect(await tool.render()).toBe(true);
    expect(draw).toHaveBeenCalledWith('https://site.example.test/');

    await user.click(screen.getByRole('button', { name: 'Save all' }));

    expect(upload).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('status')).toHaveTextContent('Saved og-image.jpg · Saved icon-192.png');
  });

  it('redraws when the site URL changes', async () => {
    const user = userEvent.setup();
    const { elements, draw, upload } = renderPage('');
    mountImageTool(elements, { draw, upload });

    await user.type(
      screen.getByRole('textbox', { name: 'Site URL' }),
      'https://other.example.test',
    );
    await user.tab();

    await vi.waitFor(() => {
      expect(draw).toHaveBeenCalledWith('https://other.example.test/');
    });
  });
});
