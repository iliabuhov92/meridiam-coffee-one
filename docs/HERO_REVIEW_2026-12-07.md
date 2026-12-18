# Анализ первого экрана — 07.12.2026

Основание: просмотр hero-18.jpg и контрольного scene.png. Изображения разного разрешения и с разным интерфейсом; это качественная оценка, не попиксельная проверка.

| Приоритет | Наблюдение | Действие | Критерий |
|---|---|---|---|
| 1 | Поддон выглядит бронзовым, задняя панель почти равномерная | Раздельно настроить отражения и шероховатость стали | Поддон читается как сталь, сохраняет объём и прорези; панель имеет плавный световой переход |
| 1 | Стекло и вода слабо отделяются от фона | Проверить оптику и согласованность отражений в трёх положениях | Уровень воды читается без непрозрачной полосы, наклон не создаёт артефактов |
| 2 | Дерево красноватое, блики привлекают внимание | Проверить нейтральность цвета и шероховатость отдельно от общего света | Фон поддерживает машину; фактура остаётся видимой |
| 2 | Маркировка слишком бледная; чашка и ручка выглядят гладко | Проверить масштаб маркировки, блики глазури и матовой ручки | Детали читаются в общем кадре без искусственной обводки |
| 3 | Нет свежей общей приёмки после локальных изменений | Снять одинаковые камеры, проверить настольный и мобильный экраны, начало анимации | Отсутствуют визуальные регрессии, горизонтальное переполнение и ошибки |

Последовательность: металл → стекло → фон → детали → общий регресс. Программные тесты не заменяют визуальную оценку. Все пункты пока не закрыты.

## Начало реализации — release-19

Поддону и верхней решётке назначены отдельные нейтральные студийные отражения с интенсивностью 0,32 вместо общей карты кухни; шероховатость 0,36. В первом кадре ушёл выраженный бронзовый оттенок, прорези и отражения читаются. Проверено в браузере 1280×720, ошибок нет; кадр `review/release/hero-19.jpg`. Это художественная настройка отражений, а не точное воспроизведение окружения. Остальные пункты анализа остаются открытыми.


## Release 20 — деревянный фон

Уменьшена тёплая тонировка древесины: цвет материала #b1b9c0 вместо #d2c5b2. Множитель шероховатости фотографической карты увеличен с 0,75 до 0,96. Сохранены текстуры, нормали, геометрия и освещение. В браузере фон выглядит менее красным, блики мягче; это локальное улучшение, а не достижение полного фотореализма.

Проверка: первый экран 1280×720, ошибок консоли нет, 19/19 автоматических тестов пройдены. Снимок: review/release/hero-20.jpg. Полная повторная проверка всех анимаций в этой версии не проводилась. Остаток: оптика кувшина, глубина и неоднородность металлических поверхностей, убедительность мелких предметов.


## Release 23 - pitcher

Smoothed vessel profile (64 subdivisions), refined handle shape and thickness, removed opaque shadow from the glass handle. Expanded free surface and meniscus toward the inner wall. Broadened reflection cards and added upper/rear cards for tilted views. Removed water-air exit reflection at the glass floor; added critical-angle reflection for lateral water exit.

Verified hero, paused pour and continuation to coffee preparation; console errors: none; tests: 19/19. Evidence: review/release/hero-23.jpg and pour-23.jpg. Limitation: screen-space optics remain approximate; water is still subtle against the dark countertop. Full photographic equivalence is not established.


## Release 26 - visible liquid surface

Set explicit render order for the free water surface (3) and meniscus (4), after the glass body. This prevents the transmissive body pass from replacing their reflections with its opaque-scene sample. Added an upper-left reflection card and increased meniscus radius from .003 to .0045. Surface environment intensity remains equal to the glass (1.35); rejected a brightness-only workaround.

Verified hero and tilted pouring, then continued to the coffee step. Console errors: none. Evidence: review/release/hero-26.jpg and pour-26.jpg. Surface is now visibly distinct at the hero waterline. This fixes compositing, not full multilayer optical transport; photographic equivalence remains unproven.
