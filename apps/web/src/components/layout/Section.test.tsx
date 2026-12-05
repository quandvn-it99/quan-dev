import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SECTION_ID } from '../../content/navigation';
import { changeLanguage } from '../../i18n';
import { Section } from './Section';

describe('Section', () => {
  it('is a region named by its h2', () => {
    render(
      <Section sectionId={SECTION_ID.skills} title="Tools I use every day">
        <p>Body</p>
      </Section>,
    );

    const region = screen.getByRole('region', { name: 'Tools I use every day' });
    expect(region).toHaveAttribute('id', 'skills');

    const heading = screen.getByRole('heading', { level: 2, name: 'Tools I use every day' });
    expect(heading).toHaveAttribute('id', 'skills-title');
    expect(region).toContainElement(screen.getByText('Body'));
  });

  it.each([
    ['en', '01 — Skills', '04 — Certifications'],
    ['vi', '01 — Kỹ năng', '04 — Chứng chỉ'],
  ] as const)(
    'shows the eyebrow with the menu number and label in %s',
    async (language, skills, certifications) => {
      await changeLanguage(language);
      render(
        <>
          <Section sectionId={SECTION_ID.skills} title="A" />
          <Section sectionId={SECTION_ID.certifications} title="B" />
        </>,
      );

      expect(screen.getByText(skills)).toBeInTheDocument();
      expect(screen.getByText(certifications)).toBeInTheDocument();
    },
  );

  it('keeps the eyebrow out of the heading', () => {
    render(<Section sectionId={SECTION_ID.skills} title="Tools I use every day" />);

    const heading = screen.getByRole('heading', { level: 2 });
    expect(heading).toHaveTextContent(/^Tools I use every day$/);
    expect(heading).not.toContainElement(screen.getByText('01 — Skills'));
  });

  it('numbers contact after the menu sections', () => {
    render(<Section sectionId={SECTION_ID.contact} title="Let’s talk" />);

    expect(screen.getByText('05 — Contact')).toBeInTheDocument();
  });

  it('has no eyebrow for the hero', () => {
    render(<Section sectionId={SECTION_ID.top} title="Hero" />);

    expect(screen.queryByText(/ — /)).not.toBeInTheDocument();
  });

  it('wraps the heading and the content in a panel only when asked', () => {
    const { rerender } = render(
      <Section sectionId={SECTION_ID.skills} title="A">
        <p>Body</p>
      </Section>,
    );
    expect(
      screen.getByRole('region', { name: 'A' }).querySelector('.panel'),
    ).not.toBeInTheDocument();

    rerender(
      <Section sectionId={SECTION_ID.skills} title="A" panelClassName="panel">
        <p>Body</p>
      </Section>,
    );
    // One box around everything: the eyebrow, the heading and the content.
    const panel = screen.getByText('Body').closest<HTMLElement>('.panel');
    expect(panel).toContainElement(screen.getByRole('heading', { level: 2 }));
    expect(panel).toContainElement(screen.getByText('01 — Skills'));
    expect(screen.getByRole('region', { name: 'A' })).toContainElement(panel);
  });

  it('keeps the whole title as the region name when part of it is styled', () => {
    render(
      <Section
        sectionId={SECTION_ID.contact}
        title={
          <>
            Need an app? <span>Let’s talk.</span>
          </>
        }
      />,
    );

    expect(screen.getByRole('region', { name: 'Need an app? Let’s talk.' })).toBeInTheDocument();
  });

  it('shows the subtitle only when given', () => {
    const { rerender } = render(<Section sectionId={SECTION_ID.skills} title="A" />);
    expect(screen.queryByText('Short intro')).not.toBeInTheDocument();

    rerender(<Section sectionId={SECTION_ID.skills} title="A" subtitle="Short intro" />);
    expect(screen.getByText('Short intro')).toBeInTheDocument();
  });
});
