/** Оптимизированные фото (src/assets/photos/<key>.webp) и их честные описания. Учителей среди них нет. */
export const PHOTOS: { key: string; alt: string }[] = [
  { key: 'hero-class', alt: 'Ученики за партами в светлом кабинете, учительница пишет на доске' },
  { key: 'about-room', alt: 'Светлый учебный кабинет: парты, стулья, доска и книжный шкаф' },
  { key: 'course-math-5-9', alt: 'Рука с карандашом записывает примеры с дробями в тетради в клетку' },
  { key: 'course-math-oge', alt: 'Ученик решает геометрическую задачу в тетради за партой у окна' },
  { key: 'course-math-ege-profil', alt: 'Тетрадь в клетку с чертежами куба, конуса и треугольников, рядом циркуль и линейка' },
  { key: 'course-russian-5-9', alt: 'Школьник пишет ручкой в тетради рядом с открытым учебником' },
  { key: 'course-russian-oge', alt: 'Проверенная рукописная работа с исправлениями и открытая книга на столе' },
  { key: 'course-russian-ege', alt: 'Старшеклассник пишет за столом у окна, рядом стопка книг и лампа' },
  { key: 'post-ege-math-profil', alt: 'Листы с решением, тетрадь в клетку и кухонный таймер на столе' },
  { key: 'post-oge-russian', alt: 'Раскрытый словарь, стопка книг и блокнот с ручкой у окна' },
]

export const COURSE_PHOTO: Record<string, string> = {
  'matematika/5-9-klass': 'course-math-5-9',
  'matematika/oge': 'course-math-oge',
  'matematika/ege-profil': 'course-math-ege-profil',
  'russkij-yazyk/5-9-klass': 'course-russian-5-9',
  'russkij-yazyk/oge': 'course-russian-oge',
  'russkij-yazyk/ege': 'course-russian-ege',
}
