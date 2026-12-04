# Quy tắc đặt tên (nguồn duy nhất – skill `/naming-convention` kiểm tra theo file này)

## Chung

- Tên bằng **tiếng Anh**, rõ nghĩa, không viết tắt khó hiểu (`btn` → `button`, trừ `id`, `url`, `api`, `dto`)
- Thư mục: `kebab-case` (`language-switcher/`), trừ project .NET dùng `PascalCase`

## TypeScript / React

| Loại | Quy tắc | Ví dụ |
|---|---|---|
| Component (file + tên) | PascalCase, `.tsx` | `HeroSection.tsx`, `export function HeroSection()` |
| Props type | `<Component>Props` | `HeroSectionProps` |
| Hook | `use` + PascalCase, `.ts` | `useLanguage.ts` |
| Hàm, biến | camelCase | `formatDate`, `projectList` |
| Boolean | tiền tố `is/has/can/should` | `isMenuOpen`, `hasError` |
| Xử lý sự kiện | `handle<Sự kiện>`; prop nhận: `on<Sự kiện>` | `handleLanguageChange`, `onLanguageChange` |
| Hằng số module | UPPER_SNAKE_CASE | `MAX_PROJECTS`, `SUPPORTED_LANGUAGES` |
| Type / interface | PascalCase, **không** tiền tố `I` | `Project`, `CertificationItem` |
| Enum-like | object `as const` + type union | `const LANGUAGE = { vi: 'vi', en: 'en' } as const` |
| File tiện ích | camelCase `.ts` | `formatDate.ts` |
| Test | cùng tên + `.test.ts(x)` | `HeroSection.test.tsx` |
| Playwright | kebab-case + `.spec.ts` | `language-switch.spec.ts` |
| Khoá i18n | camelCase, nhóm theo section | `hero.title`, `experience.jobs.fpt.role` |
| CSS / Tailwind | dùng class Tailwind; class tự đặt kebab-case | `glow-ring` |

- Export: named export, không `export default` (trừ khi framework bắt buộc)
- Mỗi file một component chính

## C# / .NET (Phase 3+)

| Loại | Quy tắc | Ví dụ |
|---|---|---|
| Namespace, class, method, property | PascalCase | `QuanDev.Application.Lessons`, `GetLessonAsync` |
| Interface | `I` + PascalCase | `ILessonService` |
| Field private | `_camelCase` | `_dbContext` |
| Tham số, biến cục bộ | camelCase | `lessonId` |
| Hằng số | PascalCase | `DefaultPageSize` |
| Method async | hậu tố `Async` | `SaveChangesAsync` |
| Controller | danh từ số nhiều + `Controller` | `LessonsController` |
| DTO | `<Hành động><Đối tượng>Request/Response` | `CreateLessonRequest`, `LessonResponse` |
| Entity | danh từ số ít | `Lesson`, `VocabularyWord` |
| Test method | `Method_Scenario_ExpectedResult` | `GetLessonAsync_IdNotFound_ReturnsNull` |

## Database (SQL Server)

| Loại | Quy tắc | Ví dụ |
|---|---|---|
| Bảng | PascalCase số nhiều | `Lessons`, `VocabularyWords` |
| Cột | PascalCase | `CreatedAt`, `IsPublished` |
| Khoá chính | `Id` | |
| Khoá ngoại | `<Entity>Id` | `LessonId` |
| Index | `IX_<Bảng>_<Cột>` | `IX_Lessons_Slug` |
| Migration | PascalCase mô tả việc | `AddLessonSlug` |

## API

- URL: chữ thường, kebab-case, danh từ số nhiều: `/api/lessons/{id}/vocabulary-words`
- JSON: camelCase
