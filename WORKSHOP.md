# Git: упражнения на QA Board

Вы включите фильтр задач, выпустите версии `1.1.0` и `1.1.1`, вручную разрешите конфликт. Затем пройдёте отдельное упражнение с короткой feature-веткой и fast-forward слиянием в `trunk`.

Нужны Git 2.28 или новее и текстовый редактор. Для просмотра доски откройте `index.html` как локальный файл: сервер и пакеты не нужны. Выполняйте команды по порядку в терминале из папки клона. После каждой правки сохраняйте файл и обновляйте страницу.

## 1. Получите свою копию

Выберите один из двух способов.

### Собственный fork на GitHub

Откройте [исходный репозиторий](https://github.com/tolcheev/git-workflows-lab) и нажмите **Fork**. Снимите галочку **Copy the main branch only**, чтобы скопировать учебные ветки. Создайте fork в своём аккаунте.

Скопируйте HTTPS-адрес своего fork через кнопку **Code**. В команде ниже замените `YOUR-LOGIN` на свой логин GitHub:

```sh
git clone https://github.com/YOUR-LOGIN/git-workflows-lab.git git-workflows-practice
cd git-workflows-practice
```

### Локальная практика без fork

Скачайте публичный репозиторий в новую папку. Аккаунт GitHub для этого не нужен:

```sh
git clone https://github.com/tolcheev/git-workflows-lab.git git-workflows-practice
cd git-workflows-practice
```

Отключите отправку в исходный репозиторий. Команда меняет только адрес для push; чтение через fetch продолжит работать:

<!-- exercise:commands -->
```sh
git remote set-url --push origin DISABLED
```

Если преподаватель передал готовый репозиторий на вашем компьютере, вместо HTTPS-адреса в `git clone` можно указать полный путь к нему. Архив ZIP не подойдёт: в нём нет истории Git и подготовленных веток.

### Настройте автора только для этого клона

Подставьте своё имя и email вместо примеров. Для публичных коммитов можно взять адрес `noreply` из настроек GitHub. Эти команды не меняют глобальные настройки Git. Подпись коммитов и hooks здесь выключены локально, чтобы упражнение не зависело от настроек других проектов.

<!-- exercise:commands -->
```sh
git config --local user.name "Student Name"
git config --local user.email "student@example.com"
git config --local commit.gpgsign false
git config --local tag.gpgsign false
git config --local core.hooksPath .git/lab-no-hooks
git status
git remote -v
git branch -a
git log --oneline --decorate --all --graph
```

В `git branch -a` должны быть `origin/main`, `origin/develop`, `origin/trunk`, `origin/scenario/conflict-copy` и `origin/scenario/conflict-layout`. Если веток нет, остановитесь: создайте fork со всеми ветками или возьмите полный локальный репозиторий. Не создавайте отсутствующие ветки от `main`, иначе конфликт не получится.

`git status` показывает текущую ветку и несохранённые в Git изменения. `git log` показывает коммиты. Префикс `origin/` обозначает локальное представление ветки удалённого репозитория; оно обновляется при `git fetch origin`.

## 2. Feature: включите фильтр Severity

Создайте локальную `develop`, связанную с `origin/develop`. От неё создайте ветку задачи:

<!-- exercise:commands -->
```sh
git switch -c develop --track origin/develop
git switch -c feature/severity-filter
git branch --show-current
```

В `board.js` замените `severityFilter: false,` на `severityFilter: true,`. Остальные настройки оставьте как есть.

<!-- exercise:edit {"file":"board.js","old":"severityFilter: false,","new":"severityFilter: true,"} -->

Обновите `index.html`. Появится список Severity. Выберите **High**: останутся две задачи; верните **Все уровни**: снова видны шесть.

Теперь сохраните правку в Git:

<!-- exercise:commands -->
```sh
git status
git diff
git add board.js
git diff --cached
git commit -m "feat: enable severity filter"
git log -1 --oneline
```

`git diff` сравнивает рабочие файлы с индексом. `git add` помещает выбранные изменения в индекс, а `git diff --cached` показывает будущий коммит. `git commit` сохраняет этот снимок в истории текущей ветки.

Влейте feature в `develop`. `--no-ff` создаст отдельный merge-коммит даже там, где Git мог бы просто передвинуть указатель ветки:

<!-- exercise:commands -->
```sh
git switch develop
git merge --no-ff feature/severity-filter -m "merge: severity filter into develop"
git status
```

После слияния фильтр работает и в `develop`. В `main` его пока нет.

## 3. Release: подготовьте и отметьте 1.1.0

Создайте release-ветку от `develop`:

<!-- exercise:commands -->
```sh
git switch -c release/1.1.0
```

В `VERSION` замените единственную строку `1.0.0` на `1.1.0`.

<!-- exercise:edit {"file":"VERSION","old":"1.0.0\n","new":"1.1.0\n"} -->

В `index.html` замените `<span id="version">1.0.0</span>` на `<span id="version">1.1.0</span>`. HTML хранит видимый номер отдельно, чтобы страница могла работать по `file://` без чтения `VERSION` через сеть.

<!-- exercise:edit {"file":"index.html","old":"<span id=\"version\">1.0.0</span>","new":"<span id=\"version\">1.1.0</span>"} -->

В `CHANGELOG.md` вставьте этот раздел перед `## 1.0.0`:

```md
## 1.1.0

- Добавлен фильтр Severity.

```

<!-- exercise:edit {"file":"CHANGELOG.md","old":"## 1.0.0","new":"## 1.1.0\n\n- Добавлен фильтр Severity.\n\n## 1.0.0"} -->

Проверьте доску: номер `1.1.0`, фильтр **High** оставляет две задачи, **Все уровни** возвращает шесть. Заголовок `QA Borad` пока не исправляйте: это отдельный hotfix.

<!-- exercise:commands -->
```sh
git diff
git add VERSION index.html CHANGELOG.md
git commit -m "release: prepare 1.1.0"
git switch main
git merge --no-ff release/1.1.0 -m "release: merge 1.1.0 into main"
git tag -a v1.1.0 -m "QA Board 1.1.0"
git switch develop
git merge --no-ff main -m "merge: release 1.1.0 back into develop"
git log --oneline --decorate --all --graph
```

Обратное слияние вернуло релизные изменения в `develop`. Тег `v1.1.0` отмечает коммит релиза в `main`; он не запускает деплой. Для публикации приложения нужна отдельная настройка доставки.

## 4. Настоящий конфликт: два варианта заголовка

Подготовленные ветки меняют одну строку `boardTitle` в `board.js`. Обе созданы от исходной `develop`, до вашего фильтра. Разрешайте конфликт в отдельной локальной ветке `exercise/resolve-conflict`: она не войдёт в учебный релиз.

<!-- exercise:commands -->
```sh
git switch --no-track -c exercise/resolve-conflict origin/scenario/conflict-copy
```

Следующая команда должна завершиться ошибкой с текстом `CONFLICT`. Это ожидаемый результат:

<!-- exercise:conflict -->
```sh
git merge --no-ff origin/scenario/conflict-layout -m "merge: combine board headings"
```

Посмотрите, что Git не смог объединить:

<!-- exercise:commands -->
```sh
git status
git diff
```

В `board.js` появится блок примерно такого вида:

```text
    <<<<<<< HEAD
      boardTitle: "QA Board / Release checks",
    =======
      boardTitle: "QA Board / Team desk",
    >>>>>>> origin/scenario/conflict-layout
```

Первый вариант пришёл из текущей ветки, второй из вливаемой. Замените весь блок, включая строки `<<<<<<<`, `=======` и `>>>>>>>`, одной строкой:

```js
  boardTitle: "QA Board / Release desk",
```

<!-- exercise:edit {"file":"board.js","resolve":true,"new":"  boardTitle: \"QA Board / Release desk\",\n"} -->

Обновите страницу: заголовок должен стать `QA Board / Release desk`. Фильтра в этой ветке нет, поскольку упражнение началось до его добавления. Проверьте правку и завершите слияние:

<!-- exercise:commands -->
```sh
git diff --check
git add board.js
git diff --cached
git commit -m "merge: resolve board title conflict"
git status
git log -1 --format=%P
```

Последняя команда покажет два хеша родителей merge-коммита. `git status` должен сообщить о чистой рабочей папке. Не сливайте `exercise/resolve-conflict` в `main` или `develop`.

## 5. Hotfix: исправьте заголовок выпущенной версии

В `main` осталась опечатка `QA Borad`. Начните исправление от выпущенной версии:

<!-- exercise:commands -->
```sh
git switch main
git switch -c hotfix/title
```

В `board.js` замените `boardTitle: "QA Borad",` на `boardTitle: "QA Board",`.

<!-- exercise:edit {"file":"board.js","old":"boardTitle: \"QA Borad\",","new":"boardTitle: \"QA Board\","} -->

В `VERSION` замените `1.1.0` на `1.1.1`.

<!-- exercise:edit {"file":"VERSION","old":"1.1.0\n","new":"1.1.1\n"} -->

В `index.html` замените `<span id="version">1.1.0</span>` на `<span id="version">1.1.1</span>`.

<!-- exercise:edit {"file":"index.html","old":"<span id=\"version\">1.1.0</span>","new":"<span id=\"version\">1.1.1</span>"} -->

В `CHANGELOG.md` вставьте перед `## 1.1.0`:

```md
## 1.1.1

- Исправлена опечатка в заголовке доски.

```

<!-- exercise:edit {"file":"CHANGELOG.md","old":"## 1.1.0","new":"## 1.1.1\n\n- Исправлена опечатка в заголовке доски.\n\n## 1.1.0"} -->

Проверьте заголовок `QA Board` и номер `1.1.1` на странице. Убедитесь, что фильтр продолжает работать. Сохраните hotfix и влейте его в обе долгоживущие ветки:

<!-- exercise:commands -->
```sh
git diff
git add board.js VERSION index.html CHANGELOG.md
git commit -m "fix: correct board title in 1.1.1"
git switch main
git merge --no-ff hotfix/title -m "hotfix: merge title fix into main"
git tag -a v1.1.1 -m "QA Board 1.1.1"
git switch develop
git merge --no-ff hotfix/title -m "hotfix: bring title fix into develop"
git status
```

Исправление должно присутствовать и в `main`, и в `develop`, иначе следующий релиз может вернуть опечатку. Тег `v1.1.0` остался на прежнем коммите.

## 6. Trunk-based: одна короткая feature-ветка

Учебная `trunk` начинается от `v1.0.0` и не содержит релизов из предыдущих разделов. Поэтому здесь снова видны версия `1.0.0` и исходный заголовок. В этом упражнении не исправляйте его и не включайте Severity.

Создайте локальную `trunk`, получите сведения об удалённом репозитории и убедитесь, что она актуальна:

<!-- exercise:commands -->
```sh
git switch -c trunk --track origin/trunk
git fetch origin
git merge --ff-only origin/trunk
git switch -c feature/compact-view
```

В `board.js` замените `compactMode: false,` на `compactMode: true,`.

<!-- exercise:edit {"file":"board.js","old":"compactMode: false,","new":"compactMode: true,"} -->

В `VERSION` замените `1.0.0` на `1.1.0`.

<!-- exercise:edit {"file":"VERSION","old":"1.0.0\n","new":"1.1.0\n"} -->

В `index.html` замените `<span id="version">1.0.0</span>` на `<span id="version">1.1.0</span>`.

<!-- exercise:edit {"file":"index.html","old":"<span id=\"version\">1.0.0</span>","new":"<span id=\"version\">1.1.0</span>"} -->

В `CHANGELOG.md` вставьте перед `## 1.0.0`:

```md
## 1.1.0 (trunk)

- Добавлен компактный вид доски.

```

<!-- exercise:edit {"file":"CHANGELOG.md","old":"## 1.0.0","new":"## 1.1.0 (trunk)\n\n- Добавлен компактный вид доски.\n\n## 1.0.0"} -->

Обновите страницу: появилась подпись «Компактный вид», карточки стали ниже, описания скрылись. Номер версии `1.1.0`, задач по-прежнему шесть.

<!-- exercise:commands -->
```sh
git diff
git add board.js VERSION index.html CHANGELOG.md
git commit -m "feat: add compact board view"
git switch trunk
git fetch origin
git merge --ff-only origin/trunk
git switch feature/compact-view
git merge --ff-only trunk
git switch trunk
git merge --ff-only feature/compact-view
git tag -a trunk-v1.1.0 -m "QA Board trunk exercise 1.1.0"
git log --oneline --decorate trunk
git status
```

В этом локальном упражнении никто параллельно не меняет удалённую `trunk`, поэтому синхронизация проходит без новых коммитов. Финальное `--ff-only` передвигает `trunk` на коммит feature без merge-коммита. Если история разошлась и Git отказался делать fast-forward, остановитесь и разберите новые коммиты; принудительная отправка здесь не нужна.

Название `trunk-v1.1.0` отделяет этот тег от релиза Git Flow `v1.1.0`. В реальной команде trunk-based требует частой интеграции небольших изменений и автоматических проверок; само имя `trunk` или флаг `--ff-only` не задаёт процесс.

## 7. Проверьте результат

<!-- exercise:commands -->
```sh
git show v1.1.0:VERSION
git show v1.1.1:VERSION
git show trunk-v1.1.0:VERSION
git branch --contains hotfix/title
git log --oneline --decorate --all --graph
```

Первые команды покажут `1.1.0`, затем `1.1.1`, затем `1.1.0` из независимого упражнения. В списке веток с hotfix должны быть `main` и `develop`. У `trunk` своя короткая линия истории от исходного релиза.

## Необязательно: отправьте результат в свой fork

Сначала выполните `git remote -v`. Адрес `origin` должен указывать на ваш GitHub-аккаунт. Если там `tolcheev/git-workflows-lab` или путь к репозиторию преподавателя, ничего не отправляйте. Создайте собственный fork со всеми ветками и замените адрес `origin` на HTTPS-адрес своего fork:

```sh
git remote set-url origin https://github.com/YOUR-LOGIN/git-workflows-lab.git
git remote set-url --push origin https://github.com/YOUR-LOGIN/git-workflows-lab.git
git remote -v
```

Вторая команда снимает локальный запрет отправки и задаёт ваш fork как адрес для push. После проверки обоих адресов отправьте только перечисленные ветки и теги:

```sh
git push origin main develop release/1.1.0 hotfix/title feature/severity-filter
git push origin trunk feature/compact-view
git push origin v1.1.0 v1.1.1 trunk-v1.1.0
```

Ветка с конфликтом останется локальной. Если сервер отклонит отправку, не обходите отказ принудительным push: проверьте адрес и сравните историю своего fork.

### Создайте PR внутри своего fork

Feature из упражнения уже слита локально. Для отдельной практики PR создайте новую небольшую правку:

```sh
git switch develop
git switch -c feature/readme-note
```

Добавьте в конец `README.md` строку `Практика PR пройдена в собственном fork.` и сохраните файл.

```sh
git diff
git add README.md
git commit -m "docs: add personal practice note"
git push -u origin feature/readme-note
```

На GitHub откройте свой fork и создайте Pull Request. Проверьте оба поля репозитория: **base repository** и **head repository** должны указывать на `YOUR-LOGIN/git-workflows-lab`. Для **base** выберите `develop`, для **compare** выберите `feature/readme-note`.

GitHub может предложить исходный репозиторий автора в качестве base repository. Перед созданием PR замените его на свой fork. Посмотрите **Files changed**: там должна быть только добавленная строка README. Создайте и при желании слейте PR в собственном fork. Автору учебного репозитория отправлять его не нужно.

## Если нужно начать заново

Сохраните текущую папку: она пригодится для разбора ошибки. Создайте новый клон исходного учебного репозитория в папке с другим именем. Используйте исходник преподавателя, если ваш fork уже содержит результаты упражнений. Снова настройте локальное имя и email по разделу 1.

Чтобы повторить только конфликт, сначала сохраните нужные незакоммиченные изменения в отдельные файлы вне репозитория. Если слияние ещё не завершено, выполните `git merge --abort`. Затем из чистой рабочей папки создайте новую ветку с другим именем:

```sh
git switch --no-track -c exercise/resolve-conflict-again origin/scenario/conflict-copy
git merge --no-ff origin/scenario/conflict-layout -m "merge: retry board headings"
```

Команда снова получит конфликт. Разрешите его по разделу 4 и сохраните отдельным коммитом; старый результат останется в прежней ветке.
