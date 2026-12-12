# Перечень изображений блюд, баннера, эталона и ингредиентов Chef's Challenge

Все изображения блюд и баннера сохранены в исходном разрешении и пропорциях без растягивания, сжатия и обрезки. Иконки ингредиентов сконвертированы из утверждённой коллекции `1024×1024` в `WebP 180×180` с сохранением пропорций (1:1) и центрированием продукта.

## Блюда уровней 1–10 (`src/img/games/chef-challenge/dishes/`)

| Уровень | Блюдо | Файлы | Разрешение | Пропорции |
| :---: | :--- | :--- | :---: | :---: |
| 1 | Греческий салат | `level-1.jpg`, `level-1.webp` | `1264×848` | ~3:2 |
| 2 | Тыквенный суп | `level-2.jpg`, `level-2.webp` | `1264×848` | ~3:2 |
| 3 | Плов со свининой | `level-3.jpg`, `level-3.webp` | `1264×848` | ~3:2 |
| 4 | Пицца с грибами | `level-4.jpg`, `level-4.webp` | `1264×848` | ~3:2 |
| 5 | Жаркое со свининой | `level-5.jpg`, `level-5.webp` | `1264×848` | ~3:2 |
| 6 | Оливье с варёной колбасой | `level-6.jpg`, `level-6.webp` | `1264×848` | ~3:2 |
| 7 | Крабовый салат с рисом | `level-7.jpg`, `level-7.webp` | `1024×1024` | 1:1 |
| 8 | Голубцы | `level-8.jpg`, `level-8.webp` | `1024×1024` | 1:1 |
| 9 | Яблочный пирог | `level-9.jpg`, `level-9.webp` | `1024×1024` | 1:1 |
| 10 | Украинский борщ | `level-10.jpg`, `level-10.webp` | `1024×1024` | 1:1 |

## Рекламный баннер (`src/img/games/chef-challenge/`)

| Элемент | Файлы | Разрешение | Пропорции |
| :--- | :--- | :---: | :---: |
| Рекламный баннер игры для главной страницы | `promo-banner.jpg`, `promo-banner.webp` | `1376×768` | ~16:9 |

## Эталон дизайна интерфейса (`references/`)

Хранится в корне репозитория (вне `src/`, поэтому не попадает в публикуемую сборку `docs/`) как главный визуальный референс оформления игры:

| Элемент | Файл | Формат | Разрешение | Источник |
| :--- | :--- | :---: | :---: | :--- |
| Утверждённый макет-скриншот интерфейса Chef's Challenge | `references/chef-challenge-design-reference.png` | PNG | `810×462` | `image.png_a89c8386.png` |

## Ингредиенты уровней 1–10 (`src/img/games/chef-challenge/items/`)

- **Количество файлов:** 133 `*.webp` (заменены все 27 старых иконок уровня 1 и добавлены 106 новых для уровней 2–10).
- **Параметры конвертации:** WebP, `180×180`, `fit: "contain"` (сохранение пропорций 1:1, центрирование по центру на кремовом фоне). Оригинальные JPG `1024×1024` на Рабочем столе не изменялись и не удалялись.
- **Правило по маслам:**
  - `oliveOil` — отдельная фотография оливкового масла с веточкой оливы (`Oil_cruet_with_olive_twig_88ffa772.jpg`).
  - `sunflowerOil` и `vegOil` — используют один утверждённый исходник (`Glass_oil_cruet_filled_with_0d99eeb5.jpg`), поскольку не встречаются вместе ни в одном уровне.
- **Алиасы в `ITEMS_CATALOG` (`src/games/chef-challenge/levels.js`, всего 136 ключей для 133 `imgKey`):**
  - `tomato` → `tomatoes.webp` («Помидор», уровень 4)
  - `freshTomatoes` → `tomatoes.webp` («Свежие помидоры», уровень 10)
  - `freshCucumber` → `cucumber.webp` («Свежий огурец», уровень 7)

| № | imgKey | Файл | Название в `levels.js` | Уровни | Разрешение | Размер | Исходник (`фото к игре`) |
| :---: | :--- | :--- | :--- | :--- | :---: | :---: | :--- |
| 1 | `almondFlakes` | `almondFlakes.webp` | Миндальные лепестки | 9(отвл) | `180×180` | 5.6 KB | `Almond_flakes_in_glass_bowl_3e866215.jpg` |
| 2 | `apple` | `apple.webp` | Яблоки | 6(отвл), 7(отвл), 9(обяз) | `180×180` | 4.5 KB | `Three_apples_on_cream_background_6cf28261.jpg` |
| 3 | `artichoke` | `artichoke.webp` | Артишоки | 1(отвл) | `180×180` | 6.5 KB | `Artichoke_cut_in_half_54899137.jpg` |
| 4 | `arugula` | `arugula.webp` | Руккола | 1(отвл), 4(отвл) | `180×180` | 5.3 KB | `Arugula_leaves_on_cream_background_dc1deb30.jpg` |
| 5 | `avocado` | `avocado.webp` | Авокадо | 7(отвл) | `180×180` | 5.4 KB | `Avocado_displayed_on_warm_backgr…_accefb43.jpg` |
| 6 | `bakingPowder` | `bakingPowder.webp` | Разрыхлитель | 9(обяз) | `180×180` | 3.7 KB | `Baking_powder_in_glass_bowl_5badf633.jpg` |
| 7 | `balsamic` | `balsamic.webp` | Бальзамический уксус | 1(отвл) | `180×180` | 3.1 KB | `Balsamic_vinegar_glass_bottle_a4a0af06.jpg` |
| 8 | `barberry` | `barberry.webp` | Барбарис | 3(обяз) | `180×180` | 6.6 KB | `Dried_barberries_in_glass_bowl_9f9e5770.jpg` |
| 9 | `basil` | `basil.webp` | Базилик | 4(обяз) | `180×180` | 3.8 KB | `Basil_leaves_on_cream_background_00e4e8c0.jpg` |
| 10 | `bayLeaf` | `bayLeaf.webp` | Лавровый лист | 3(отвл), 5(обяз), 8(обяз), 10(обяз) | `180×180` | 4.5 KB | `Dried_bay_leaves_centered_1eb90dea.jpg` |
| 11 | `beef` | `beef.webp` | Говядина | 3(отвл) | `180×180` | 5.2 KB | `Chef_Challenge_beef_ingredient_i…_d226248e.jpg` |
| 12 | `beetroot` | `beetroot.webp` | Свёкла | 10(обяз) | `180×180` | 4.5 KB | `Red_beetroots_ingredient_image_546cce64.jpg` |
| 13 | `blackPepper` | `blackPepper.webp` | Чёрный перец | 5(обяз), 6(отвл), 7(отвл), 8(обяз), 10(обяз) | `180×180` | 6.7 KB | `Glass_bowl_filled_with_peppercorns_a27a5b86.jpg` |
| 14 | `boiledRice` | `boiledRice.webp` | Варёный рис | 6(отвл), 7(обяз) | `180×180` | 4.8 KB | `Glass_bowl_with_cooked_rice_6a34090b.jpg` |
| 15 | `boiledSausage` | `boiledSausage.webp` | Варёная колбаса | 6(обяз) | `180×180` | 2.9 KB | `Pink_sausage_slices_on_background_4d3ea01b.jpg` |
| 16 | `buckwheat` | `buckwheat.webp` | Гречневая крупа | 8(отвл) | `180×180` | 8.4 KB | `Glass_bowl_with_buckwheat_groats_0e037200.jpg` |
| 17 | `bulgur` | `bulgur.webp` | Булгур | 3(отвл), 8(отвл) | `180×180` | 7 KB | `Bulgur_wheat_on_cream_background_47de35dc.jpg` |
| 18 | `butter` | `butter.webp` | Сливочное масло | 2(обяз), 3(отвл), 5(отвл), 8(отвл), 9(обяз), 10(отвл) | `180×180` | 2.3 KB | `Create_fresh_butter_ingredient_i…_923dee88.jpg` |
| 19 | `cannedCorn` | `cannedCorn.webp` | Консервированная кукуруза | 6(отвл), 7(обяз) | `180×180` | 7 KB | `Corn_kernels_in_glass_bowl_d0bb4a1b.jpg` |
| 20 | `capers` | `capers.webp` | Каперсы | 1(отвл), 6(отвл) | `180×180` | 7.6 KB | `Green_capers_in_glass_bowl_31603678.jpg` |
| 21 | `cardamom` | `cardamom.webp` | Кардамон | 9(отвл) | `180×180` | 5.1 KB | `Cardamom_pods_in_spice_bowl_080c3185.jpg` |
| 22 | `carrot` | `carrot.webp` | Морковь | 2(обяз), 3(обяз), 5(обяз), 6(обяз), 7(отвл), 8(обяз), 10(обяз) | `180×180` | 3.2 KB | `Создание_изображения_оранжевой_м…_be44b047.jpg` |
| 23 | `celeryRoot` | `celeryRoot.webp` | Корень сельдерея | 5(отвл), 10(отвл) | `180×180` | 6.2 KB | `Celeriac_root_on_cream_background_7cd2e99d.jpg` |
| 24 | `celeryStalk` | `celeryStalk.webp` | Стебель сельдерея | 2(отвл) | `180×180` | 5 KB | `Celery_stalks_on_cream_background_b5eeeae4.jpg` |
| 25 | `champignons` | `champignons.webp` | Шампиньоны | 4(обяз), 5(отвл), 8(отвл) | `180×180` | 3.7 KB | `Three_white_button_mushrooms_b222b990.jpg` |
| 26 | `chanterelles` | `chanterelles.webp` | Лисички | 4(отвл) | `180×180` | 4.3 KB | `Chanterelle_mushrooms_on_background_b70643b4.jpg` |
| 27 | `cheddar` | `cheddar.webp` | Сыр чеддер | 4(отвл) | `180×180` | 2.8 KB | `Cheddar_cheese_block_cut_slice_9b48cf1d.jpg` |
| 28 | `cherryTomatoes` | `cherryTomatoes.webp` | Помидоры черри | 1(отвл), 4(отвл) | `180×180` | 4.3 KB | `Cherry_tomatoes_on_vine_1fe11789.jpg` |
| 29 | `chickenFillet` | `chickenFillet.webp` | Куриное филе | 3(отвл), 6(отвл) | `180×180` | 2.9 KB | `Raw_chicken_breast_fillets_artwork_54db87e8.jpg` |
| 30 | `chickpeas` | `chickpeas.webp` | Нут | 3(отвл) | `180×180` | 5.4 KB | `Dry_chickpeas_on_background_bcc2a8f0.jpg` |
| 31 | `chiliPepper` | `chiliPepper.webp` | Острый перец чили | 3(отвл) | `180×180` | 2.7 KB | `Red_chili_pepper_centered_e8705324.jpg` |
| 32 | `cinnamon` | `cinnamon.webp` | Корица | 9(обяз) | `180×180` | 6.4 KB | `Cinnamon_sticks_and_ground_cinnamon_0090949c.jpg` |
| 33 | `cocoaPowder` | `cocoaPowder.webp` | Какао-порошок | 9(отвл) | `180×180` | 4.9 KB | `Cocoa_powder_in_glass_bowl_2f0888e7.jpg` |
| 34 | `coconutMilk` | `coconutMilk.webp` | Кокосовое молоко | 2(отвл) | `180×180` | 3.4 KB | `Coconut_milk_in_glass_bowl_cedca204.jpg` |
| 35 | `corianderSeeds` | `corianderSeeds.webp` | Кориандр в зёрнах | 3(отвл) | `180×180` | 5.8 KB | `Coriander_seeds_on_cream_background_a6111c5a.jpg` |
| 36 | `cornStarch` | `cornStarch.webp` | Кукурузный крахмал | 9(отвл) | `180×180` | 3.8 KB | `Corn_starch_in_glass_bowl_0417e122.jpg` |
| 37 | `cottageCheese` | `cottageCheese.webp` | Творог | 9(отвл) | `180×180` | 6.1 KB | `Cottage_cheese_in_bowl_6234eae5.jpg` |
| 38 | `crabSticks` | `crabSticks.webp` | Крабовые палочки | 6(отвл), 7(обяз) | `180×180` | 4.7 KB | `Red_and_white_crab_sticks_81e6f157.jpg` |
| 39 | `cream` | `cream.webp` | Сливки | 2(обяз), 8(отвл) | `180×180` | 2.6 KB | `Glass_cream_pitcher_with_cream_6acfed8c.jpg` |
| 40 | `creamCheese` | `creamCheese.webp` | Сливочный сыр | 2(отвл) | `180×180` | 2.1 KB | `Cream_cheese_block_image_fe418aaa.jpg` |
| 41 | `croutons` | `croutons.webp` | Пшеничные сухарики | 2(отвл) | `180×180` | 5.3 KB | `Generating_bread_croutons_image_e6df2885.jpg` |
| 42 | `cucumber` | `cucumber.webp` | Огурец / Свежий огурец | 1(обяз), 6(отвл), 7(обяз) | `180×180` | 4.4 KB | `Two_cucumbers_ingredient_image_c…_d85799be.jpg` |
| 43 | `cumin` | `cumin.webp` | Зира | 3(обяз) | `180×180` | 5.9 KB | `Cumin_seeds_in_glass_bowl_eeeb5a3c.jpg` |
| 44 | `dill` | `dill.webp` | Укроп | 1(отвл), 5(отвл), 6(отвл), 7(отвл), 8(отвл) | `180×180` | 7.2 KB | `Fresh_dill_bunch_centered_9ccd5eed.jpg` |
| 45 | `driedApricots` | `driedApricots.webp` | Курага | 3(отвл) | `180×180` | 4.6 KB | `Dried_apricots_on_cream_background_7ba454d7.jpg` |
| 46 | `driedMushrooms` | `driedMushrooms.webp` | Сушёные грибы | 10(отвл) | `180×180` | 5.7 KB | `Dried_mushrooms_on_cream_background_ebdc3262.jpg` |
| 47 | `eggplant` | `eggplant.webp` | Баклажан | 5(отвл) | `180×180` | 4 KB | `Two_eggplants_cut_in_half_b0fb68ec.jpg` |
| 48 | `eggs` | `eggs.webp` | Яйца | 6(обяз), 7(обяз), 8(отвл), 9(обяз) | `180×180` | 3 KB | `Two_whole_and_cracked_eggs_5e8fcf40.jpg` |
| 49 | `feta` | `feta.webp` | Сыр фета | 1(обяз), 4(отвл) | `180×180` | 4 KB | `Feta_cheese_block_and_cubes_8c9251a3.jpg` |
| 50 | `garlic` | `garlic.webp` | Чеснок | 2(обяз), 4(отвл), 5(обяз), 7(отвл), 8(обяз), 10(обяз) | `180×180` | 3.8 KB | `Create_fresh_garlic_cloves_image_366054dc.jpg` |
| 51 | `garlicHead` | `garlicHead.webp` | Целая головка чеснока | 3(обяз) | `180×180` | 3.8 KB | `Garlic_bulb_ingredient_image_cre…_d1451939.jpg` |
| 52 | `ginger` | `ginger.webp` | Корень имбиря | 2(отвл) | `180×180` | 4.6 KB | `Fresh_ginger_root_image_16bb099c.jpg` |
| 53 | `goatCheese` | `goatCheese.webp` | Козий сыр | 1(отвл) | `180×180` | 3.1 KB | `Goat_cheese_log_sliced_adc445c6.jpg` |
| 54 | `goudaGrated` | `goudaGrated.webp` | Тёртая Гауда | 4(обяз), 6(отвл), 7(отвл) | `180×180` | 2.7 KB | `Gouda_cheese_slices_cut_off_23232290.jpg` |
| 55 | `grapeLeaves` | `grapeLeaves.webp` | Виноградные листья | 8(отвл) | `180×180` | 5.3 KB | `Grape_leaf_with_branching_veins_4ea26350.jpg` |
| 56 | `greenPeas` | `greenPeas.webp` | Зелёный горошек | 5(отвл), 6(обяз), 7(отвл) | `180×180` | 6.8 KB | `Green_peas_in_glass_bowl_719172e8.jpg` |
| 57 | `greenPepper` | `greenPepper.webp` | Зелёный сладкий перец | 1(обяз), 4(отвл), 5(отвл), 8(отвл), 10(отвл) | `180×180` | 4.3 KB | `Create_green_sweet_bell_peppers_e3ce7460.jpg` |
| 58 | `ham` | `ham.webp` | Ветчина | 6(отвл) | `180×180` | 4.6 KB | `Sliced_ham_on_background_0e4c0b5f.jpg` |
| 59 | `honey` | `honey.webp` | Мёд | 9(отвл) | `180×180` | 4.4 KB | `Honey_pot_with_dipper_3cbb4340.jpg` |
| 60 | `iceberg` | `iceberg.webp` | Салат айсберг | 1(отвл) | `180×180` | 5.6 KB | `Iceberg_lettuce_showing_layered_…_baeb18f0.jpg` |
| 61 | `jalapeno` | `jalapeno.webp` | Перец халапеньо | 4(отвл) | `180×180` | 4.4 KB | `Jalapeño_peppers_cut_lengthwise_7aca200b.jpg` |
| 62 | `kalamata` | `kalamata.webp` | Оливки Каламата | 1(обяз), 4(отвл), 6(отвл) | `180×180` | 5.2 KB | `Kalamata_olives_in_glass_bowl_29189abb.jpg` |
| 63 | `kefir` | `kefir.webp` | Кефир | 9(отвл) | `180×180` | 3.6 KB | `Glass_jug_with_kefir_1f0dda82.jpg` |
| 64 | `ketchup` | `ketchup.webp` | Кетчуп | 4(отвл) | `180×180` | 2.4 KB | `Red_ketchup_in_glass_bottle_20a7ef9e.jpg` |
| 65 | `leek` | `leek.webp` | Лук-порей | 2(отвл) | `180×180` | 4.1 KB | `Create_ingredient_image_for_leeks_86f6afc4.jpg` |
| 66 | `lemon` | `lemon.webp` | Лимон | 9(обяз) | `180×180` | 3.7 KB | `Whole_and_cut_lemon_cb57ee4d.jpg` |
| 67 | `lemonJuice` | `lemonJuice.webp` | Лимонный сок | 1(отвл), 6(отвл), 10(отвл) | `180×180` | 3.9 KB | `Lemon_juice_in_bowl_8165af13.jpg` |
| 68 | `mayonnaise` | `mayonnaise.webp` | Майонез | 4(отвл), 6(обяз), 7(обяз) | `180×180` | 3.5 KB | `Mayonnaise_in_glass_bowl_b9ef4fba.jpg` |
| 69 | `meatBroth` | `meatBroth.webp` | Мясной бульон | 3(отвл), 5(обяз), 8(обяз) | `180×180` | 4.4 KB | `Meat_broth_in_ceramic_bowl_4da74fe4.jpg` |
| 70 | `milk` | `milk.webp` | Молоко | 2(отвл), 9(отвл) | `180×180` | 1.3 KB | `Milk_bottle_ingredient_image_0aba8371.jpg` |
| 71 | `mint` | `mint.webp` | Мята | 1(отвл) | `180×180` | 6.3 KB | `Mint_sprigs_on_cream_background_df8ab577.jpg` |
| 72 | `mozzarella` | `mozzarella.webp` | Моцарелла | 1(отвл), 4(обяз) | `180×180` | 2.8 KB | `Mozzarella_ball_revealing_soft_i…_ef373390.jpg` |
| 73 | `mustard` | `mustard.webp` | Горчица | 6(отвл) | `180×180` | 4 KB | `Mustard_in_glass_bowl_ea23d6e3.jpg` |
| 74 | `napaCabbage` | `napaCabbage.webp` | Пекинская капуста | 7(отвл), 8(отвл) | `180×180` | 7.5 KB | `Napa_cabbage_on_cream_background_740be2ca.jpg` |
| 75 | `nutmeg` | `nutmeg.webp` | Мускатный орех | 2(отвл), 9(отвл) | `180×180` | 5.9 KB | `Nutmeg_seeds_displayed_for_chall…_296fb471.jpg` |
| 76 | `oatFlakes` | `oatFlakes.webp` | Овсяные хлопья | 9(отвл) | `180×180` | 6.8 KB | `Glass_bowl_filled_with_oats_13ed1c85.jpg` |
| 77 | `oliveOil` | `oliveOil.webp` | Оливковое масло | 1(обяз), 2(отвл), 4(обяз), 7(отвл) | `180×180` | 3.8 KB | `Oil_cruet_with_olive_twig_88ffa772.jpg` |
| 78 | `onion` | `onion.webp` | Лук | 2(обяз), 3(обяз), 5(обяз), 6(отвл), 7(отвл), 8(обяз), 10(обяз) | `180×180` | 3.6 KB | `Two_whole_yellow_onions_1dc7d8c5.jpg` |
| 79 | `oregano` | `oregano.webp` | Сушёный орегано | 1(обяз), 4(обяз) | `180×180` | 7 KB | `Dried_oregano_in_spice_bowl_22d9cc00.jpg` |
| 80 | `oysterMushrooms` | `oysterMushrooms.webp` | Вешенки | 4(отвл) | `180×180` | 4.3 KB | `Grey-beige_oyster_mushrooms_on_b…_89ae7df5.jpg` |
| 81 | `parmesan` | `parmesan.webp` | Тёртый пармезан | 2(отвл), 4(отвл) | `180×180` | 6.2 KB | `Grated_Parmesan_cheese_in_bowl_07ecea78.jpg` |
| 82 | `parsley` | `parsley.webp` | Петрушка | 1(отвл), 3(отвл), 5(отвл), 6(отвл), 7(отвл) | `180×180` | 8.1 KB | `Flat_leaf_parsley_bunch_1206787c.jpg` |
| 83 | `parsleyRoot` | `parsleyRoot.webp` | Корень петрушки | 10(отвл) | `180×180` | 5.7 KB | `Parsley_root_with_leaves_3a1be007.jpg` |
| 84 | `parsnip` | `parsnip.webp` | Пастернак | 10(отвл) | `180×180` | 3 KB | `Parsnip_root_on_cream_background_4bfbbbef.jpg` |
| 85 | `pear` | `pear.webp` | Груша | 9(отвл) | `180×180` | 3.6 KB | `Pears_cut_in_half_5311fdda.jpg` |
| 86 | `pickledCucumbers` | `pickledCucumbers.webp` | Солёные огурцы | 4(отвл), 6(обяз), 7(отвл) | `180×180` | 4.4 KB | `Pickled_cucumbers_on_background_14326f45.jpg` |
| 87 | `pork` | `pork.webp` | Свинина | 3(обяз), 5(обяз) | `180×180` | 4.5 KB | `Create_raw_pork_pieces_image_469f7fb5.jpg` |
| 88 | `porkMince` | `porkMince.webp` | Свиной фарш | 8(обяз) | `180×180` | 6.1 KB | `Raw_ground_pork_mince_mound_c40b2ab0.jpg` |
| 89 | `porkRibs` | `porkRibs.webp` | Свинина на косточке | 10(обяз) | `180×180` | 5.2 KB | `Raw_pork_ribs_ingredient_image_b581bac2.jpg` |
| 90 | `potato` | `potato.webp` | Картофель | 2(отвл), 5(обяз), 6(обяз), 7(отвл), 10(обяз) | `180×180` | 3.3 KB | `Potatoes_for_Chef_Challenge_41001af7.jpg` |
| 91 | `powderedSugar` | `powderedSugar.webp` | Сахарная пудра | 9(отвл) | `180×180` | 4.4 KB | `Powdered_sugar_in_glass_bowl_e37bfebb.jpg` |
| 92 | `prunes` | `prunes.webp` | Чернослив | 5(отвл), 10(отвл) | `180×180` | 5.4 KB | `Dried_prunes_cut_open_68b3edde.jpg` |
| 93 | `pumpkin` | `pumpkin.webp` | Тыква | 2(обяз) | `180×180` | 4.4 KB | `Create_pumpkin_ingredient_image_c223334f.jpg` |
| 94 | `pumpkinSeeds` | `pumpkinSeeds.webp` | Тыквенные семечки | 2(отвл) | `180×180` | 6.1 KB | `Create_green_pumpkin_seeds_image_a6fd8abf.jpg` |
| 95 | `quince` | `quince.webp` | Айва | 3(отвл) | `180×180` | 3.2 KB | `Quince_fruit_on_warm_background_2a04b054.jpg` |
| 96 | `raisins` | `raisins.webp` | Изюм | 3(отвл), 9(отвл) | `180×180` | 6.4 KB | `Raisins_on_cream_background_536039d7.jpg` |
| 97 | `redCabbage` | `redCabbage.webp` | Краснокочанная капуста | 8(отвл), 10(отвл) | `180×180` | 6.9 KB | `Red_cabbage_on_cream_background_32416536.jpg` |
| 98 | `redOnion` | `redOnion.webp` | Красный лук | 1(обяз), 4(отвл) | `180×180` | 5.1 KB | `Create_red_onion_ingredient_image_56d7e09b.jpg` |
| 99 | `redWineVinegar` | `redWineVinegar.webp` | Красный винный уксус | 1(отвл) | `180×180` | 2.2 KB | `Glass_vinegar_bottle_on_background_0058718b.jpg` |
| 100 | `rice` | `rice.webp` | Рис | 3(обяз), 8(обяз) | `180×180` | 6 KB | `Uncooked_white_rice_mound_a48ddcb6.jpg` |
| 101 | `rosemary` | `rosemary.webp` | Розмарин | 4(отвл), 5(отвл) | `180×180` | 6.1 KB | `Rosemary_sprigs_on_cream_background_03b0b31d.jpg` |
| 102 | `salt` | `salt.webp` | Соль | 2(обяз), 3(обяз), 4(обяз), 5(обяз), 6(обяз), 7(обяз), 8(обяз), 9(обяз), 10(обяз) | `180×180` | 5.2 KB | `Glass_salt_cellar_with_salt_43dcc708.jpg` |
| 103 | `semolina` | `semolina.webp` | Манная крупа | 9(отвл) | `180×180` | 5 KB | `Glass_bowl_filled_with_semolina_56337fab.jpg` |
| 104 | `shallot` | `shallot.webp` | Лук-шалот | 1(отвл), 2(отвл) | `180×180` | 4.1 KB | `Shallots_displayed_on_cream_back…_04dd38e0.jpg` |
| 105 | `shrimp` | `shrimp.webp` | Креветки | 7(отвл) | `180×180` | 3.6 KB | `Cooked_shrimp_game_icon_dd22fbb0.jpg` |
| 106 | `smokedPaprika` | `smokedPaprika.webp` | Паприка | 3(отвл), 5(отвл), 8(отвл), 10(отвл) | `180×180` | 6.1 KB | `Ground_sweet_paprika_on_cream_c4e7537c.jpg` |
| 107 | `smokedSausage` | `smokedSausage.webp` | Копчёная колбаса | 6(отвл) | `180×180` | 5.3 KB | `Smoked_sausage_slices_on_background_ac3c6bb8.jpg` |
| 108 | `sourCream` | `sourCream.webp` | Сметана | 2(отвл), 5(отвл), 6(отвл), 7(отвл), 8(обяз), 9(отвл) | `180×180` | 3.8 KB | `Glass_bowl_of_sour_cream_a648bf9e.jpg` |
| 109 | `spinach` | `spinach.webp` | Шпинат | 1(отвл) | `180×180` | 4.5 KB | `Spinach_leaves_on_cream_background_e6f60521.jpg` |
| 110 | `springOnion` | `springOnion.webp` | Зелёный лук | 1(отвл), 3(отвл), 6(отвл), 7(отвл) | `180×180` | 3.9 KB | `Green_onions_on_cream_background_115945cb.jpg` |
| 111 | `squid` | `squid.webp` | Кальмары | 7(отвл) | `180×180` | 3.2 KB | `Raw_squid_on_cream_background_0d7296f9.jpg` |
| 112 | `sugar` | `sugar.webp` | Сахар | 9(обяз) | `180×180` | 5.6 KB | `Sugar_in_glass_bowl_41be7ed5.jpg` |
| 113 | `sunDriedTomatoes` | `sunDriedTomatoes.webp` | Вяленые помидоры | 1(отвл), 4(отвл) | `180×180` | 7.1 KB | `Sun-dried_tomatoes_in_glass_bowl_f03a174f.jpg` |
| 114 | `sunflowerOil` | `sunflowerOil.webp` | Подсолнечное масло | 1(отвл), 9(отвл), 10(обяз) | `180×180` | 3.6 KB | `Glass_oil_cruet_filled_with_0d99eeb5.jpg` |
| 115 | `sweetPotato` | `sweetPotato.webp` | Батат | 2(отвл) | `180×180` | 3.9 KB | `Create_sweet_potato_image_ff2d99de.jpg` |
| 116 | `thyme` | `thyme.webp` | Тимьян | 2(отвл), 5(отвл) | `180×180` | 5.7 KB | `Thyme_sprigs_for_game_tile_9195a56c.jpg` |
| 117 | `tomatoes` | `tomatoes.webp` | Помидоры / Помидор / Свежие помидоры | 1(обяз), 4(обяз), 7(отвл), 8(отвл), 10(отвл) | `180×180` | 4.4 KB | `Creating_ingredient_image_with_t…_5cb7bf24.jpg` |
| 118 | `tomatoPaste` | `tomatoPaste.webp` | Томатная паста | 3(отвл), 5(обяз), 8(обяз), 10(обяз) | `180×180` | 5.3 KB | `Tomato_paste_in_glass_bowl_d3b76ee0.jpg` |
| 119 | `tomatoSauce` | `tomatoSauce.webp` | Томатный соус | 4(обяз) | `180×180` | 4.5 KB | `Tomato_sauce_in_glass_bowl_7a1f372a.jpg` |
| 120 | `turmeric` | `turmeric.webp` | Куркума | 2(отвл), 3(отвл) | `180×180` | 5.7 KB | `Turmeric_powder_in_glass_bowl_d9a240a5.jpg` |
| 121 | `turnip` | `turnip.webp` | Репа | 5(отвл), 10(отвл) | `180×180` | 5.3 KB | `Two_fresh_turnips_on_background_40ba075e.jpg` |
| 122 | `vanillaSugar` | `vanillaSugar.webp` | Ванильный сахар | 9(обяз) | `180×180` | 4.8 KB | `Vanilla_sugar_in_glass_bowl_7da3a02c.jpg` |
| 123 | `vegBroth` | `vegBroth.webp` | Овощной бульон | 2(обяз) | `180×180` | 4 KB | `Vegetable_bouillon_cubes_image_c…_1bb55466.jpg` |
| 124 | `vegOil` | `vegOil.webp` | Растительное масло | 3(обяз), 5(обяз), 8(обяз) | `180×180` | 3.6 KB | `Glass_oil_cruet_filled_with_0d99eeb5.jpg` |
| 125 | `vinegar` | `vinegar.webp` | Уксус | 10(обяз) | `180×180` | 3.2 KB | `Glass_vinegar_bottle_on_background_0b0bb82c.jpg` |
| 126 | `walnuts` | `walnuts.webp` | Грецкие орехи | 9(отвл) | `180×180` | 6.6 KB | `Walnut_shells_with_kernels_75db53ba.jpg` |
| 127 | `water` | `water.webp` | Вода | 3(обяз), 10(обяз) | `180×180` | 3 KB | `Create_glass_of_water_image_59d4dbd0.jpg` |
| 128 | `wheatFlour` | `wheatFlour.webp` | Пшеничная мука | 5(отвл), 8(отвл), 9(обяз) | `180×180` | 4.7 KB | `Glass_bowl_of_wheat_flour_05fb4eb2.jpg` |
| 129 | `whiteBeans` | `whiteBeans.webp` | Белая фасоль | 10(обяз) | `180×180` | 4.2 KB | `Create_dry_white_beans_image_8473c428.jpg` |
| 130 | `whiteCabbage` | `whiteCabbage.webp` | Белокочанная капуста | 8(обяз), 10(обяз) | `180×180` | 6.3 KB | `Create_white_cabbage_ingredient_…_c7d4ff88.jpg` |
| 131 | `whitePepper` | `whitePepper.webp` | Белый перец | 2(отвл) | `180×180` | 5.8 KB | `White_peppercorns_in_glass_bowl_271c2fe6 (1).jpg` |
| 132 | `yellowPepper` | `yellowPepper.webp` | Жёлтый сладкий перец | 1(отвл), 4(отвл), 7(отвл) | `180×180` | 4.3 KB | `Two_yellow_bell_peppers_3d6595f0.jpg` |
| 133 | `zucchini` | `zucchini.webp` | Кабачок | 2(отвл), 5(отвл) | `180×180` | 3.6 KB | `Two_zucchini_with_round_slices_b2a8245a.jpg` |
