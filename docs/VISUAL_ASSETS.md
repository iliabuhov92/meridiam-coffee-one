# Визуальные ассеты — 03.12.2026

## Новые локальные материалы

- `assets/environment/studio_small_09_1k.hdr` — [Studio Small 09, Poly Haven](https://polyhaven.com/a/studio_small_09), HDR 1K, CC0.
- `assets/materials/rock-diffuse.jpg`, `rock-roughness.jpg`, `rock-normal.jpg` — [Rock Surface, Poly Haven](https://polyhaven.com/a/rock_surface), JPG 1K, CC0. Карта normal в формате OpenGL. Материал тонирован и сглажен для тёмной столешницы.
- Условия источника: https://polyhaven.com/license. Страница лицензии проверена при загрузке.
- `assets/materials/walnut.png` — ранее созданная текстура ореха проекта, сохранена.
- `vendor/RGBELoader.js`, `vendor/lights/RectAreaLightUniformsLib.js`, `vendor/lights/RectAreaLightTexturesLib.js` — официальные модули Three.js r170, MIT; источник https://github.com/mrdoob/three.js/tree/r170/examples/jsm. Общая лицензия Three.js сохранена в vendor.

Новые рабочие HDR и карты камня занимают около 4,1 МБ. Во время просмотра внешние сервисы не вызываются. При недоступности текстур предусмотрены локальные процедурные материалы и резервное окружение.

SSAO был проверен и исключён из рабочего конвейера: ухудшал края прозрачных предметов. На первом экране применяется сглаживание WebGL; существующая глубина резкости используется в сценарии.


## Итерация 11 — 04.12.2026

- `assets/models/pachira.glb` — Poly Haven Pachira Aquatica 01, вариант c, CC0: https://polyhaven.com/a/pachira_aquatica_01. Использован ранее загруженный локальный исходник; текстуры уменьшены до 512 px и сохранены в WebP.
- `assets/lighting/kitchen-reflections.hdr` — рассчитано в Blender Cycles из геометрии данного проекта и указанного выше Studio Small 09.
- `assets/lighting/kitchen-light.hdr` — карта прямого и отражённого рассеянного света кухни, 1024×1024. Не является фоновым изображением.
- `assets/lighting/kitchen-geometry.json`, `kitchen-geometry.bin.gz` — геометрия 34 кухонных объектов со вторым набором UV. Аппарат не заменяется картинкой.
- `vendor/GLTFLoader.js`, `vendor/Reflector.js` — Three.js r170, MIT, общая лицензия `vendor/LICENSE-three`.
- Библиотеки исследовательского рендера: `vendor/LICENSE-pathtracer`, `vendor/LICENSE-mesh-bvh`. Не загружаются основной страницей.

Скрипты расчёта находятся в `scripts/lighting`. После изменения порядка или формы объектов нужен повторный экспорт и расчёт; проверка границ геометрии предотвращает применение явно несовместимых данных. Материалы Blender и тяжёлые промежуточные файлы находятся в `review/physical` и не нужны для публикации сайта.


## Итерация 14 — 04.12.2026

`assets/environment/window-daylight-14.jpg` — создано встроенным imagegen для этого проекта, расфокусированный дневной фон с зеленью для существующего окна. Исходник: `/Users/iliamorozov/.codex/generated_images/01a23731-7683-7411-aade-47e6dee5f7c1/exec-427b3370-ee51-472e-a2f2-911a093d912b.png`. Экспорт JPEG 512×768, качество 82. Это не фотография реального места и не фон всей кухни.


## Проход 17
`assets/lighting/kitchen-reflections-17.hdr` — рассчитанная локально в Blender карта текущей сцены Coffee One. Исходный проект и скрипт: `review/physical/iteration17/hero-lighting.blend`, `scripts/lighting/reflection17.py`. Внешние фотографии использованы только для визуального сравнения; в сайт не включены. Ссылки — в HERO_COMPLETION_SPEC.md.

## Проход по референсу — 04.12.2026

- `assets/environment/window-garden-final.jpg` — генерация imagegen для существующего окна, JPEG 683×1024. Промпт: `review/final-pass/window-garden-prompt.txt`. Вымышленный сад, не фотография конкретного места.
- `assets/lighting/counter-final.hdr`, `.bin.gz`, `.json` — собственный расчёт Blender Cycles по сцене проекта, новая UV-развёртка столешницы, 1024², 48 samples. Скрипт `scripts/lighting/bake-counter.py`; исходная сцена `review/final-pass/physical/hero-lighting.blend`. Старые глобальные карты кухни основной страницей не загружаются.
- `src/photography.js` — процедурная маска листвы и локальное отражение с виртуальными световыми полосами. Внешние изображения для маски не использованы.
- `review/final-pass/physical/cycles-hero-final.png` — контрольный офлайн-рендер, не фон сайта.

## Photo-18o

Новых внешних изображений нет. Использовано существующее Studio Small 09 для отражений стекла и металла, процедурные карты шлифовки уточнены в src/materials.js. Контактные тени — src/contact-shading.js на базе включённого Three.js SSAOPass (MIT). Сценарии и графика остаются трёхмерными; screenshot/ref image не используются как подмена первого экрана. Исследовательские photo-pilot.html и src/photo-pilot.js не загружаются основным index.html.
