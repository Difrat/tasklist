export interface TagStyle {
  bg: string;
  text: string;
  border: string;
}

const MATTE_TAG_PALETTE: TagStyle[] = [
  // 1. Пыльный шалфей (зелёный)
  { bg: "rgba(72, 110, 89, 0.16)", text: "#3B5E4B", border: "rgba(72, 110, 89, 0.36)" },
  // 2. Приглушённая терракота (оранжевый)
  { bg: "rgba(199, 107, 67, 0.16)", text: "#9E4C29", border: "rgba(199, 107, 67, 0.36)" },
  // 3. Пыльная слива (фиолетовый)
  { bg: "rgba(120, 102, 140, 0.16)", text: "#59496B", border: "rgba(120, 102, 140, 0.36)" },
  // 4. Приглушённая охра (тёплый песочный)
  { bg: "rgba(181, 143, 66, 0.17)", text: "#7D6022", border: "rgba(181, 143, 66, 0.38)" },
  // 5. Серо-голубой сланец (холодный синий)
  { bg: "rgba(78, 117, 138, 0.16)", text: "#3A5D70", border: "rgba(78, 117, 138, 0.36)" },
  // 6. Пыльная роза (приглушённый бордовый)
  { bg: "rgba(166, 91, 108, 0.16)", text: "#7D3E4C", border: "rgba(166, 91, 108, 0.36)" },
  // 7. Морская волна (приглушённый бирюзовый)
  { bg: "rgba(69, 128, 122, 0.16)", text: "#32635E", border: "rgba(69, 128, 122, 0.36)" },
  // 8. Оливковый мох
  { bg: "rgba(125, 135, 72, 0.17)", text: "#58612D", border: "rgba(125, 135, 72, 0.38)" },
];

export function getTagStyle(tagId: number, dark: boolean): TagStyle {
  const base = MATTE_TAG_PALETTE[Math.abs(tagId) % MATTE_TAG_PALETTE.length];
  if (!dark) return base;

  // В тёмной теме делаем текст светлее для высокой читаемости
  return {
    bg: base.bg.replace("0.16", "0.24").replace("0.17", "0.25"),
    text: "#E6ECE8",
    border: base.border.replace("0.36", "0.48").replace("0.38", "0.50"),
  };
}
