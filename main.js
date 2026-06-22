import {
  constants,
  createReadStream,
  createWriteStream,
} from 'node:fs';

import {
  access,
  rm,
} from 'node:fs/promises';

import {
  basename,
  dirname,
  extname,
  join,
} from 'node:path';

import {
  createGzip,
  createGunzip,
} from 'node:zlib';

import { pipeline } from 'node:stream/promises';

console.log('#58. JavaScript homework example file');

async function getUniqueFilePath(filePath){
    let resultPath = filePath;
    let number = 1;

    const extension = extname(filePath);
    const fileName = basename(filePath, extension);
    const directory = dirname(filePath);

    while(true){
        try{
            await access(resultPath, constants.F_OK);

            resultPath = join(
                directory,
                `${fileName}(${number})${extension}`,
            );
            number += 1;
        } catch (error){
            if(error.code == 'ENOENT'){
                return resultPath;
            }
            throw error;
        }
    }
}


/*
 *
 * #1
 *
 * Технічне завдання для розробки функції "compressFile"
 *
 * Задача:
 * Розробити асинхронну функцію, що використовує алгоритм Gzip для компресії заданого файлу.
 * Функція має генерувати унікальне ім'я для компресованого файлу, якщо файл з таким іменем вже існує,
 * та забезпечувати високий рівень надійності та безпеки процесу компресії.
 *
 * Функціональні вимоги:
 * 1. Вхідні параметри:
 *    - `filePath`: Шлях до файлу, який потрібно компресувати.
 *
 * 2. Вихідні дані:
 *    - Функція повертає шлях до компресованого файлу як рядок.
 *
 * 3. Унікальність:
 *    - Перевірка наявності існуючих файлів з таким самим іменем і створення унікального імені файлу
 *      шляхом додавання номера до існуючого імені, якщо необхідно.
 *
 * 4. Обробка помилок:
 *    - Функція має ідентифікувати та коректно обробляти помилки читання, запису та доступу до файлів.
 *    - В разі помилок, функція має повертати відповідні повідомлення про помилку або коди помилок,
 *      що дозволяють користувачеві або іншим частинам програми адекватно реагувати на такі ситуації.
 *
 * Технічні вимоги:
 * - Використання сучасних можливостей JavaScript (ES6+), включаючи асинхронні функції, стрімове API Node.js, та ESM
 *   для легкої інтеграції та тестування.
 * - Функція має бути написана таким чином, щоб її можна було експортувати та використовувати в інших частинах програми
 *   або тестових сценаріях.
 * - Забезпечення документації коду з описом параметрів, процесу роботи, виключень, які можуть бути сгенеровані,
 *   та прикладами використання.
 * - Підготовка функції для можливості легкого мокування та тестування за допомогою JEST.
 *
 */

async function compressFile(filePath) {
  const compressedFilePath = await getUniqueFilePath(
    `${filePath}.gz`,
  );

  try{
    await pipeline(
        createReadStream(filePath),
        createGzip(),
        createWriteStream(compressedFilePath, {flags: 'wx'}),
    );
    return compressedFilePath;
  } catch (error) {
    await rm(compressedFilePath, {force: true});

    throw new Error(
        `не можна сжати файл: ${error.message}`,
        {cause: error},
    );
  }
}

/*
 *
 * #2
 *
 * Технічне завдання для розробки функції "decompressFile"
 *
 * Задача:
 * Розробити асинхронну функцію, яка використовує алгоритм Gzip для розпакування заданого компресованого файлу у вказане місце збереження. Функція має генерувати унікальне ім'я для розпакованого файлу, якщо файл з таким іменем вже існує, та забезпечувати високий рівень надійності та безпеки процесу розпакування.
 *
 * Функціональні вимоги:
 * 1. Вхідні параметри:
 *  - `compressedFilePath`: Шлях до компресованого файлу, який потрібно розпакувати.
 *  - `destinationFilePath`: Шлях, де буде збережено розпакований файл.
 *
 * 2. Вихідні дані:
 *  - Функція повертає шлях до розпакованого файлу як рядок.
 *
 * 3. Унікальність:
 *  - Перевірка наявності існуючих файлів з таким самим іменем і створення унікального імені файлу шляхом додавання номера до існуючого імені, якщо необхідно.
 *
 * 4. Обробка помилок:
 *  - Функція має ідентифікувати та коректно обробляти помилки читання, запису та доступу до файлів.
 *  - В разі помилок, функція має повертати відповідні повідомлення про помилку або коди помилок,
 *    що дозволяють користувачеві або іншим частинам програми адекватно реагувати на такі ситуації.
 *
 * Технічні вимоги:
 * - Використання сучасних можливостей JavaScript (ES6+), включаючи асинхронні функції, стрімове API Node.js, та ESM для легкої інтеграції та тестування.
 * - Функція має бути написана таким чином, щоб її можна було експортувати та використовувати в інших частинах програми або тестових сценаріях.
 * - Забезпечення документації коду з описом параметрів, процесу роботи, виключень, які можуть бути сгенеровані, та прикладами використання.
 * - Підготовка функції для можливості легкого мокування та тестування за допомогою JEST.
 *
 */

async function decompressFile(compressedFilePath, destinationFilePath) {
  const uniqueDestinationPath = await getUniqueFilePath(destinationFilePath);

  try{
    await pipeline(
        createReadStream(compressedFilePath),
        createGunzip(),
        createWriteStream(uniqueDestinationPath, {flags: 'wx'},),
    );
    return uniqueDestinationPath;
  } catch(error){
    await rm(uniqueDestinationPath, {force:true});

    throw new Error(
        `не вдалося розпакувати файл: ${error.message}`,
        {cause: error},
    );
  }
}

// ! Перевірка роботи функцій стиснення та розпакування файлів
async function performCompressionAndDecompression() {
try {
const compressedResult = await compressFile('./files/source.txt')
console.log(compressedResult)
const decompressedResult = await decompressFile(compressedResult, './files/source_decompressed.txt')
console.log(decompressedResult)
 } catch (error) {
console.error('Error during compression or decompression:', error)
 }
}
performCompressionAndDecompression()

export { compressFile, decompressFile };