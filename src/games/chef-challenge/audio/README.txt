Подключение собственной фоновой музыки для Chef's Challenge
=================================================================

1. Поместите готовый аудиофайл (рекомендуемый формат: .m4a, .mp3 или .ogg с бесшовной точкой зацикливания) в эту папку:
   smachno-studio/src/games/chef-challenge/audio/
   Например:
   smachno-studio/src/games/chef-challenge/audio/theme.m4a

2. Укажите путь к файлу в объекте CUSTOM_MUSIC_CONFIG в файле ../audio.js:
   export const CUSTOM_MUSIC_CONFIG = {
     url: "./audio/theme.m4a",
     title: "Название композиции",
     volume: 0.52
   };

3. Либо передайте адрес трека до инициализации скрипта игры через:
   window.SMACHNO_CHEF_MUSIC_URL = "./audio/theme.m4a";

4. Выполните сборку сайта:
   node smachno-studio/build.mjs

По умолчанию фоновая музыка выключена и включается пользователем независимо от звуковых эффектов.
