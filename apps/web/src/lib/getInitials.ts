/**
 * First letter of each word, upper-cased: "Nhật Quân" -> "NQ", "Đào Văn Nhật Quân" -> "ĐVNQ".
 * Keeps Vietnamese letters as they are (Đ stays Đ). Used as the avatar placeholder when there is no photo.
 *
 * The name is normalized to NFC first. In NFD form (common when text is pasted from macOS or some APIs),
 * "Ấ" is stored as "A" + two combining marks, so taking the first code point would give "A".
 */
export function getInitials(name: string): string {
  return name
    .normalize('NFC')
    .split(/\s+/)
    .filter((word) => word !== '')
    .map((word) => Array.from(word)[0]?.toLocaleUpperCase() ?? '')
    .join('');
}
