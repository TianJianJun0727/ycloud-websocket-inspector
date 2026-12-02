# Changelog · 更新日志

Dates refer to commits in this repository. The extension version was reset from 0.6.6 to 0.0.1 on September 3, 2026. Tags for the earlier series use the `legacy/` prefix.

日期取自对应版本的 Git 提交。2026 年 9 月 3 日，扩展版本号从 0.6.6 重置为 0.0.1。重置前的开发版本使用带 `legacy/` 前缀的标签。

## 0.0.7 · 2026-12-02

<details>
<summary>English</summary>

Use / from a connection or message row to search. See how many messages match and clear filters with Escape. Inspect and copy both connection addresses. Export filtered frames in display order as JSON or NDJSON.

</details>

<details>
<summary>简体中文</summary>

在连接或消息行按 / 可搜索，查看匹配数量，按 Esc 清除消息筛选。可查看并复制完整的 WebSocket 地址与来源地址。按列表顺序导出筛选结果，支持 JSON 和 NDJSON。

</details>

<details>
<summary>繁體中文</summary>

在連線或訊息列按 / 即可搜尋並查看符合筆數，按 Esc 清除篩選。可查看並複製完整的 WebSocket 位址與來源位址，並依顯示順序將結果匯出為 JSON 或 NDJSON。

</details>

<details>
<summary>日本語</summary>

接続またはメッセージの行で / を押すと検索でき、一致件数を確認できます。Esc で絞り込みを解除します。WebSocket と接続元の URL を確認・コピーでき、絞り込んだメッセージを表示順で JSON または NDJSON に書き出せます。

</details>

<details>
<summary>한국어</summary>

연결이나 메시지 행에서 / 키로 검색하고 일치하는 메시지 수를 확인하세요. Esc 키로 필터를 초기화할 수 있습니다. WebSocket 주소와 연결을 만든 페이지 또는 워커 주소를 복사하고, 검색 결과를 표시 순서대로 JSON이나 NDJSON으로 내보낼 수 있습니다.

</details>

<details>
<summary>Deutsch</summary>

Mit / in einer Verbindungs- oder Nachrichtenzeile suchen, Treffer zählen und mit Esc die Filter zurücksetzen. WebSocket- und Kontextadresse lassen sich anzeigen und kopieren. Gefilterte Nachrichten können in Anzeigereihenfolge als JSON oder NDJSON exportiert werden.

</details>

<details>
<summary>Español</summary>

Pulsa / en una conexión o mensaje para buscar y ver el número de coincidencias. Esc restablece los filtros. Consulta y copia las direcciones del WebSocket y de su contexto. Exporta los resultados en el orden visible como JSON o NDJSON.

</details>

<details>
<summary>Français</summary>

Appuyez sur / depuis une connexion ou un message pour rechercher et afficher le nombre de résultats. Échap efface les filtres. Consultez et copiez les adresses du WebSocket et de son contexte. Exportez les résultats dans l’ordre affiché au format JSON ou NDJSON.

</details>

<details>
<summary>Português (Brasil)</summary>

Pressione / em uma conexão ou mensagem para pesquisar e ver a quantidade de resultados. Esc limpa os filtros. Consulte e copie os endereços do WebSocket e do contexto. Exporte as mensagens filtradas na ordem exibida em JSON ou NDJSON.

</details>

## 0.0.6 · 2026-12-02

<details>
<summary>English</summary>

The Inspector now runs on Svelte 5 with shadcn-svelte controls. The WXT storage layer migrates existing preferences and only writes changes you make. Seasonal verses now come from each language’s own poetry.

</details>

<details>
<summary>简体中文</summary>

Inspector 迁移到 Svelte 5 和 shadcn-svelte。WXT 存储层会迁移已有偏好，只在修改后保存。四季诗句选自各语种原作。

</details>

<details>
<summary>繁體中文</summary>

Inspector 已改用 Svelte 5 與 shadcn-svelte。WXT 儲存層會移轉既有偏好，僅在修改後儲存。四季詩句選自各語言的原作。

</details>

<details>
<summary>日本語</summary>

Inspector を Svelte 5 と shadcn-svelte に移行しました。既存の設定は WXT ストレージに引き継ぎ、変更時に保存します。季節ごとに各言語の詩を表示します。

</details>

<details>
<summary>한국어</summary>

Inspector를 Svelte 5와 shadcn-svelte로 전환했습니다. 기존 설정을 WXT 저장소로 옮기고 변경한 값만 저장합니다. 계절마다 각 언어의 시를 보여 줍니다.

</details>

<details>
<summary>Deutsch</summary>

Der Inspector nutzt jetzt Svelte 5 und shadcn-svelte. Bestehende Einstellungen werden in den WXT-Speicher übernommen und nur bei Änderungen gespeichert. Die Jahreszeitenverse stammen aus der jeweiligen Sprachtradition.

</details>

<details>
<summary>Español</summary>

El Inspector utiliza Svelte 5 y shadcn-svelte. Las preferencias existentes se migran al almacenamiento de WXT y se guardan al modificarlas. Los versos de cada estación proceden de la poesía de cada idioma.

</details>

<details>
<summary>Français</summary>

L’Inspector utilise désormais Svelte 5 et shadcn-svelte. Les préférences existantes sont reprises dans le stockage WXT et enregistrées lors des modifications. Les vers de saison sont issus de la poésie de chaque langue.

</details>

<details>
<summary>Português (Brasil)</summary>

O Inspector passou a usar Svelte 5 e shadcn-svelte. As preferências existentes são migradas para o armazenamento do WXT e salvas quando alteradas. Os versos de cada estação vêm da tradição poética de cada idioma.

</details>

## 0.0.5 · 2026-12-02

<details>
<summary>English</summary>

- Firefox now starts the page listener when the inspected tab begins loading. A local Deno echo page exercises connections opened during reload alongside Dedicated Worker and SharedWorker traffic.
- Added a Firefox desktop build. Open the Inspector from the toolbar to grant access to the current site and inspect text messages on new page, Dedicated Worker and SharedWorker connections. The simulator can send a real message, close a real connection, or dispatch a receive, error or close event to application listeners.
- Firefox capture runs in session memory. A Worker must load an eligible same-origin HTTP(S) script during the session. Existing uninstrumented Workers, Blob Workers and binary frames are outside this version’s coverage. [Firefox setup and capture limits](README.md#firefox-本地验证版)
- Settings now group interface and connection preferences and let you choose a season and color mode. The version number opens the shared changelog, and settings link to the user guide.

- The simulator keeps a separate draft for each connection while you inspect frames. The recording switch supports Space and Enter. Filtering with no matches now has a distinct empty state. Use the arrow keys to browse frames, Enter to open details, and Escape to return to the frame.

</details>

<details>
<summary>简体中文</summary>

- Firefox 在被调试标签页开始加载时安装页面监听，改善刷新期间的早期建连抓包。新增 Deno 回显测试页，可同时检查页面、Dedicated Worker 与 SharedWorker 的收发和重连。
- 新增 Firefox 桌面版。在业务标签页点击工具栏图标，授权当前站点后，可查看页面、Dedicated Worker 和 SharedWorker 新连接的双向文本消息。模拟面板支持真实发送、真实关闭，以及向应用监听器分发接收、错误和关闭事件。
- Firefox 抓包数据保存在会话内存中。Worker 需要在调试期间加载可监听的同源 HTTP(S) 脚本。当前覆盖范围不含已经运行且未安装监听的 Worker、Blob Worker 和二进制帧。[Firefox 安装与抓包范围](README.md#firefox-本地验证版)
- 设置按「界面」和「连接与消息」分组，支持选择季节和明暗模式。点击版本号查看统一更新日志，设置底部可打开使用说明。

- 模拟草稿按连接保留，查看消息详情后可继续编辑。录制开关支持空格和回车。筛选无匹配时单独提示。可用方向键浏览消息、回车打开详情、Esc 返回原消息。

</details>

<details>
<summary>繁體中文</summary>

新增 Firefox 桌面版。從工具列開啟 Inspector 並授予目前網站權限後，可擷取新建頁面、Dedicated Worker 與 SharedWorker 連線的文字訊息，也能傳送訊息、關閉連線或模擬接收、錯誤及關閉事件。記錄保存在工作階段記憶體中。重新載入時，監聽器會在分頁開始載入時安裝；本地 Deno 回音頁面涵蓋重新載入與兩種 Worker。Worker 必須在監聽期間載入符合條件的同源 HTTP(S) 指令碼；既有未受監聽的 Worker、Blob Worker 及二進位訊框尚不支援。設定依介面與連線偏好分頁，可切換季節和明暗模式。點選版本號可開啟共用更新日誌，設定中可開啟使用說明。

模擬草稿依連線保留，查看訊框後可繼續編輯。錄製開關支援空白鍵與 Enter。篩選無結果時會單獨提示。使用方向鍵瀏覽訊框、Enter 開啟詳情、Esc 返回原訊框。

</details>

<details>
<summary>日本語</summary>

Firefox デスクトップ版を追加しました。ツールバーから Inspector を開き、現在のサイトへのアクセスを許可すると、ページ、Dedicated Worker、SharedWorker の新しい接続でテキストメッセージを記録できます。実際の送信・切断と、受信・エラー・切断イベントの模擬に対応します。記録はセッションのメモリに保持されます。再読み込み時はタブの読み込み開始時に監視を開始します。ローカルの Deno エコーページで再読み込みと両方の Worker を確認できます。Worker は監視中に対象となる同一オリジンの HTTP(S) スクリプトを読み込む必要があります。監視開始前から動作中の Worker、Blob Worker、バイナリフレームは対象外です。設定を画面表示と接続に分け、季節とライト／ダークを選べるようにしました。バージョン番号から共通の変更履歴、設定から使い方を開けます。

シミュレーターの下書きを接続ごとに保持します。記録スイッチはスペースと Enter に対応。絞り込み結果が空の場合は専用の表示になります。矢印キーでフレームを移動し、Enter で詳細を開き、Esc で元のフレームに戻れます。

</details>

<details>
<summary>한국어</summary>

Firefox 데스크톱 버전을 추가했습니다. 도구 모음에서 Inspector를 열고 현재 사이트 접근을 허용하면 페이지, Dedicated Worker, SharedWorker의 새 연결에서 텍스트 메시지를 기록할 수 있습니다. 실제 메시지 전송과 연결 종료, 수신·오류·종료 이벤트 모의를 지원합니다. 기록은 세션 메모리에 보관합니다. 새로고침 시 탭 로딩이 시작되면 리스너를 설치하며, 로컬 Deno 에코 페이지에서 새로고침과 두 Worker 유형을 확인할 수 있습니다. Worker는 감시 중에 지원되는 동일 출처 HTTP(S) 스크립트를 로드해야 합니다. 이미 실행 중인 미감시 Worker, Blob Worker, 바이너리 프레임은 지원하지 않습니다. 화면과 연결 설정을 분리해 계절과 밝기 모드를 선택할 수 있습니다. 버전 번호에서 공통 변경 내역을, 설정에서 사용 안내서를 엽니다.

연결별로 시뮬레이터 초안을 유지합니다. 스페이스와 Enter로 기록을 전환할 수 있으며 필터 결과가 없으면 별도로 표시합니다. 방향키로 프레임을 이동하고 Enter로 상세 정보를 연 뒤 Esc로 원래 프레임에 돌아갑니다.

</details>

<details>
<summary>Español</summary>

Se añadió una versión para Firefox de escritorio. Abre el Inspector desde la barra de herramientas y permite el acceso al sitio actual para capturar mensajes de texto en conexiones nuevas de páginas, Dedicated Workers y SharedWorkers. Puedes enviar mensajes, cerrar la conexión o simular eventos de recepción, error y cierre. Los datos se guardan en la memoria de la sesión. La escucha empieza al cargar la pestaña; una página de eco local con Deno permite probar la recarga y ambos tipos de worker. El worker debe cargar un script HTTP(S) compatible del mismo origen durante la sesión. Quedan fuera los workers ya activos sin instrumentar, los Blob Workers y las tramas binarias. Los ajustes separan interfaz y conexiones, con selección de estación y modo claro u oscuro. El número de versión abre el historial común y los ajustes enlazan a la guía.

El simulador conserva un borrador por conexión. Espacio y Enter cambian la grabación. Los filtros sin coincidencias tienen un mensaje propio. Usa las flechas para recorrer las tramas, Enter para ver los detalles y Esc para volver.

</details>

<details>
<summary>Português (Brasil)</summary>

Nova versão para Firefox no computador. Abra o Inspector pela barra de ferramentas e permita o acesso ao site atual para capturar mensagens de texto em novas conexões de páginas, Dedicated Workers e SharedWorkers. É possível enviar mensagens, fechar a conexão ou simular eventos de recebimento, erro e fechamento. As capturas ficam na memória da sessão. A escuta começa quando a aba inicia o carregamento; uma página de eco local em Deno permite testar o recarregamento e os dois tipos de worker. O worker precisa carregar um script HTTP(S) compatível da mesma origem durante a sessão. Workers já ativos sem instrumentação, Blob Workers e quadros binários ficam fora da cobertura. As configurações separam interface e conexões, com seleção de estação e modo claro ou escuro. A versão abre o histórico comum e as configurações dão acesso ao guia.

O simulador mantém um rascunho por conexão. Espaço e Enter alternam a gravação. Filtros sem resultados têm uma mensagem própria. Use as setas para navegar pelos quadros, Enter para abrir os detalhes e Esc para voltar.

</details>

<details>
<summary>Français</summary>

Une version pour Firefox sur ordinateur est disponible. Ouvrez l’Inspector depuis la barre d’outils et autorisez l’accès au site courant pour enregistrer les messages texte des nouvelles connexions de pages, Dedicated Workers et SharedWorkers. Vous pouvez envoyer un message, fermer la connexion ou simuler une réception, une erreur ou une fermeture. Les captures restent dans la mémoire de la session. L’écoute démarre dès le chargement de l’onglet. Une page d’écho Deno locale permet de tester le rechargement et les deux types de workers. Le worker doit charger pendant la session un script HTTP(S) compatible de même origine. Les workers déjà actifs sans instrumentation, les Blob Workers et les trames binaires restent hors périmètre. Les réglages distinguent interface et connexions et permettent de choisir la saison et le mode clair ou sombre. Le numéro de version ouvre le journal commun et les réglages donnent accès au guide.

Le simulateur conserve un brouillon par connexion. Espace et Entrée activent ou suspendent la capture. Un message distinct indique un filtre sans résultat. Les flèches parcourent les trames, Entrée ouvre les détails et Échap ramène à la trame.

</details>

<details>
<summary>Deutsch</summary>

Eine Desktop-Version für Firefox ist verfügbar. Nach dem Öffnen über die Symbolleiste und der Freigabe der aktuellen Website erfasst der Inspector Textnachrichten neuer Verbindungen von Seiten, Dedicated Workers und SharedWorkers. Der Simulator kann Nachrichten senden, die Verbindung schließen oder Empfangs-, Fehler- und Schließereignisse auslösen. Die Aufzeichnung bleibt im Sitzungsspeicher. Beim Neuladen startet der Listener bereits mit dem Laden des Tabs. Eine lokale Deno-Echoseite deckt Neuladen und beide Worker-Typen ab. Worker müssen während der Sitzung ein geeignetes HTTP(S)-Skript desselben Ursprungs laden. Bereits laufende, nicht instrumentierte Worker, Blob Workers und Binärframes werden nicht erfasst. Die Einstellungen trennen Oberfläche und Verbindungen; Jahreszeit und Hell-/Dunkelmodus sind wählbar. Die Versionsnummer öffnet das gemeinsame Änderungsprotokoll, die Einstellungen verlinken die Anleitung.

Der Simulator behält pro Verbindung einen Entwurf. Leertaste und Eingabetaste schalten die Aufzeichnung um. Leere Filterergebnisse erhalten einen eigenen Hinweis. Mit den Pfeiltasten blättern Sie durch Frames, mit Enter öffnen Sie Details und mit Esc kehren Sie zum Frame zurück.

</details>

## 0.0.4 · 2026-12-02

[Version commit · 版本提交](https://github.com/TianJianJun0727/ycloud-websocket-inspector/commit/c85ff1bffd895f959e745c2bb1acf8c27fe1cb03)

<details>
<summary>English</summary>

- Added English, Simplified Chinese, Traditional Chinese, Japanese, Korean, Spanish, Brazilian Portuguese, French and German across the Inspector. It follows the browser’s language preference and lets you switch languages while keeping the current connection, captured frames and simulator input.
- Moved extension metadata and UI translations into a shared `@wxt-dev/i18n` catalog.

</details>

<details>
<summary>简体中文</summary>

- Inspector 支持英语、简体中文、繁体中文、日语、韩语、西班牙语、巴西葡萄牙语、法语和德语。默认跟随浏览器语言，也可在显示设置中即时切换，并保留已选连接、抓包记录和模拟输入。
- 扩展元信息与界面翻译统一由 `@wxt-dev/i18n` 管理。

</details>

<details>
<summary>繁體中文</summary>

Inspector 支援英語、簡體中文、繁體中文、日語、韓語、西班牙語、巴西葡萄牙語、法語和德語。預設跟隨瀏覽器語言，切換時保留所選連線、已擷取的訊框與模擬輸入。擴充套件資訊與介面共用 `@wxt-dev/i18n` 翻譯目錄。

</details>

<details>
<summary>日本語</summary>

英語、簡体字中国語、繁体字中国語、日本語、韓国語、スペイン語、ブラジルポルトガル語、フランス語、ドイツ語に対応しました。初期設定はブラウザーの言語に従い、切り替えても接続の選択、記録、シミュレーターの入力を保持します。拡張機能のメタデータと画面は同じ `@wxt-dev/i18n` カタログを使います。

</details>

<details>
<summary>한국어</summary>

영어, 중국어 간체·번체, 일본어, 한국어, 스페인어, 브라질 포르투갈어, 프랑스어, 독일어를 지원합니다. 기본값은 브라우저 언어이며 전환해도 선택한 연결, 캡처한 프레임, 시뮬레이터 입력이 유지됩니다. 확장 기능 메타데이터와 화면 번역은 `@wxt-dev/i18n` 카탈로그를 공유합니다.

</details>

<details>
<summary>Español</summary>

El Inspector admite inglés, chino simplificado y tradicional, japonés, coreano, español, portugués de Brasil, francés y alemán. Usa el idioma del navegador y permite cambiarlo sin perder la conexión seleccionada, las tramas capturadas ni el texto del simulador. La interfaz y los metadatos de la extensión comparten un catálogo de `@wxt-dev/i18n`.

</details>

<details>
<summary>Português (Brasil)</summary>

O Inspector está disponível em inglês, chinês simplificado e tradicional, japonês, coreano, espanhol, português do Brasil, francês e alemão. Segue o idioma do navegador e permite trocá-lo mantendo a conexão selecionada, os quadros capturados e o texto do simulador. A interface e os metadados da extensão usam o mesmo catálogo `@wxt-dev/i18n`.

</details>

<details>
<summary>Français</summary>

L’Inspector est disponible en anglais, chinois simplifié et traditionnel, japonais, coréen, espagnol, portugais du Brésil, français et allemand. Il suit la langue du navigateur et permet d’en changer en conservant la connexion sélectionnée, les trames capturées et la saisie du simulateur. Les métadonnées de l’extension et l’interface partagent le catalogue `@wxt-dev/i18n`.

</details>

<details>
<summary>Deutsch</summary>

Der Inspector unterstützt Englisch, vereinfachtes und traditionelles Chinesisch, Japanisch, Koreanisch, Spanisch, brasilianisches Portugiesisch, Französisch und Deutsch. Er folgt der Browsersprache. Beim Wechsel bleiben Verbindungsauswahl, erfasste Frames und Simulatoreingabe erhalten. Oberfläche und Erweiterungsmetadaten verwenden einen gemeinsamen `@wxt-dev/i18n`-Katalog.

</details>

## 0.0.3 · 2026-12-02

[Version commit · 版本提交](https://github.com/TianJianJun0727/ycloud-websocket-inspector/commit/a7e3d259833edd9160bd02b2e5364277c987ccc6)

<details>
<summary>English</summary>

- Improved stability when multiple tabs refresh or reconnect with the Inspector open. New sockets are registered as they are created, avoiding a heap scan on each connection. Closing a socket releases its runtime reference.
- Improved Worker target identification and retained real connections that had exchanged no frames when their targets detached.

</details>

<details>
<summary>简体中文</summary>

- 改善 Inspector 打开时多个标签页反复刷新、重连的稳定性。新连接在创建时登记，省去每次建连的堆扫描，关闭连接时释放运行时引用。
- 改进 Worker 类型识别。目标分离时，尚未收发过消息的真实连接也会保留在列表中。

</details>

<details>
<summary>繁體中文</summary>

改善 Inspector 開啟時多個分頁重新整理或重連的穩定性。建立連線時直接登記，省去逐次堆積掃描；關閉時釋放參照。改善 Worker 目標辨識；目標中斷偵錯時，尚未交換訊框的真實連線仍保留在清單中。

</details>

<details>
<summary>日本語</summary>

Inspector を開いた状態で複数タブを再読み込み・再接続した際の安定性を改善しました。接続を生成時に登録して接続ごとのヒープ走査を省き、切断時に参照を解放します。Worker の識別を改善し、デバッグ対象から切り離されてもフレーム未送受信の実接続を一覧に残します。

</details>

<details>
<summary>한국어</summary>

Inspector가 열린 상태에서 여러 탭을 새로고침하거나 재연결할 때 안정성을 개선했습니다. 연결을 생성 시 등록해 매번 힙을 스캔할 필요를 없애고 닫을 때 참조를 해제합니다. Worker 식별을 개선했으며 디버깅 대상이 분리돼도 아직 프레임을 주고받지 않은 실제 연결을 목록에 유지합니다.

</details>

<details>
<summary>Español</summary>

Mejoró la estabilidad al recargar o reconectar varias pestañas con el Inspector abierto. Cada conexión se registra al crearse y libera su referencia al cerrarse, sin recorrer el montón en cada conexión. Se mejoró la identificación de workers y se conservan las conexiones reales sin tramas cuando se desconecta su objetivo de depuración.

</details>

<details>
<summary>Português (Brasil)</summary>

Maior estabilidade ao recarregar ou reconectar várias abas com o Inspector aberto. As conexões são registradas na criação, sem varrer o heap a cada conexão, e suas referências são liberadas no fechamento. A identificação de workers foi aprimorada. As conexões reais sem quadros continuam na lista quando o alvo de depuração é desanexado.

</details>

<details>
<summary>Français</summary>

La stabilité a été améliorée lors du rechargement ou de la reconnexion de plusieurs onglets avec l’Inspector ouvert. Les connexions sont enregistrées à leur création, sans parcourir le tas à chaque ouverture, et leur référence est libérée à la fermeture. Les workers sont mieux identifiés et les connexions réelles sans trame restent dans la liste lorsque leur cible de débogage se détache.

</details>

<details>
<summary>Deutsch</summary>

Mehr Stabilität beim Neuladen oder erneuten Verbinden mehrerer Tabs mit geöffnetem Inspector. Neue Verbindungen werden beim Erstellen registriert, ohne jedes Mal den Heap zu durchsuchen. Beim Schließen wird die Referenz freigegeben. Worker werden besser erkannt. Echte Verbindungen ohne Frames bleiben beim Abkoppeln ihres Debug-Ziels in der Liste.

</details>

## 0.0.2 · 2026-09-07

[Version commit · 版本提交](https://github.com/TianJianJun0727/ycloud-websocket-inspector/commit/26d094a73c3235079c89a414a06e428da13f960b)

<details>
<summary>English</summary>

- Improved concurrent debugger sessions. The Inspector waits for an explicit connection selection before showing its messages or enabling simulation.
- Refined the simulator and seasonal themes, enlarged the toolbar icon and added English and Chinese store metadata.
- The build now takes the manifest version from `package.json`. The tag points to the first commit that builds a 0.0.2 manifest.

</details>

<details>
<summary>简体中文</summary>

- 改进多个调试会话并行工作时的处理。Inspector 在用户明确选择连接后才展示消息并启用模拟。
- 改进模拟面板与四季主题，放大工具栏图标，并补充中英文商店元信息。
- 构建时从 `package.json` 读取扩展版本号。标签指向首个能生成 0.0.2 清单的提交。

</details>

<details>
<summary>繁體中文</summary>

改善同時執行多個偵錯工作階段的處理。選取連線後才顯示訊息並啟用模擬。調整模擬器與四季主題、放大工具列圖示並新增中英文商店資訊。建置從 `package.json` 讀取版本，標籤指向首個產生 0.0.2 資訊清單的提交。

</details>

<details>
<summary>日本語</summary>

並行デバッグを改善し、接続を選択してからメッセージ表示とシミュレーションを有効にしました。シミュレーターと四季のテーマを調整し、ツールバーのアイコンを拡大。ストア情報に英語と中国語を追加しました。バージョンは `package.json` から取得し、タグは 0.0.2 のマニフェストを初めて生成するコミットを指します。

</details>

<details>
<summary>한국어</summary>

동시 디버깅 세션 처리를 개선했습니다. 연결을 선택하면 메시지 표시와 시뮬레이션이 활성화됩니다. 시뮬레이터와 계절 테마를 다듬고 도구 모음 아이콘을 키웠으며 영어·중국어 스토어 정보를 추가했습니다. 매니페스트 버전은 `package.json`에서 가져오며 태그는 0.0.2 매니페스트를 처음 생성하는 커밋을 가리킵니다.

</details>

<details>
<summary>Español</summary>

Mejoró la gestión de sesiones simultáneas. Los mensajes y la simulación se habilitan al seleccionar una conexión. Se ajustaron el simulador y los temas estacionales, se amplió el icono y se añadieron metadatos de tienda en inglés y chino. La compilación obtiene la versión de `package.json`; la etiqueta identifica el primer commit que genera el manifiesto 0.0.2.

</details>

<details>
<summary>Português (Brasil)</summary>

Melhorias nas sessões simultâneas. As mensagens e a simulação ficam disponíveis após selecionar uma conexão. O simulador e os temas sazonais foram refinados, o ícone foi ampliado e a loja ganhou metadados em inglês e chinês. A compilação lê a versão do `package.json`; a tag aponta para o primeiro commit que gera o manifesto 0.0.2.

</details>

<details>
<summary>Français</summary>

Meilleure gestion des sessions simultanées. Il faut sélectionner une connexion pour afficher ses messages ou activer la simulation. Le simulateur et les thèmes saisonniers ont été affinés, l’icône agrandie et les métadonnées de la boutique ajoutées en anglais et en chinois. La compilation lit la version dans `package.json` ; le tag désigne le premier commit qui produit le manifeste 0.0.2.

</details>

<details>
<summary>Deutsch</summary>

Parallele Debug-Sitzungen werden besser verarbeitet. Nachrichten und Simulation stehen erst nach Auswahl einer Verbindung bereit. Simulator und Jahreszeitendesigns wurden überarbeitet, das Symbol vergrößert und englische sowie chinesische Store-Metadaten ergänzt. Die Manifestversion stammt aus `package.json`; das Tag verweist auf den ersten Commit, der ein Manifest mit Version 0.0.2 erzeugt.

</details>

## 0.0.1 · 2026-09-03

[Version commit · 版本提交](https://github.com/TianJianJun0727/ycloud-websocket-inspector/commit/b9c4aa72369ab754c533d27b09d558b90bb98a90)

<details>
<summary>English</summary>

- Reset the version number and carried forward the WXT and React Inspector. It captures WebSocket traffic across pages, Dedicated Workers and SharedWorkers, and supports message simulation on a selected connection.
- Added connection filters, sorting, tab identifiers and configurable target scans.

</details>

<details>
<summary>简体中文</summary>

- 重置版本号，沿用基于 WXT 和 React 的 Inspector。可抓取普通页面、Dedicated Worker 和 SharedWorker 中的 WebSocket 消息，并对选中的连接执行模拟。
- 增加连接筛选、排序、标签页标识和可配置的目标扫描间隔。

</details>

<details>
<summary>繁體中文</summary>

重設版本號，沿用 WXT 與 React Inspector。可擷取頁面、Dedicated Worker 與 SharedWorker 的 WebSocket 訊息，並在所選連線模擬訊息。新增連線篩選、排序、分頁識別碼及可調整的目標掃描間隔。

</details>

<details>
<summary>日本語</summary>

バージョン番号をリセットしました。WXT と React の Inspector でページ、Dedicated Worker、SharedWorker の WebSocket メッセージを記録し、選択した接続でシミュレーションできます。フィルター、並べ替え、タブ ID、スキャン間隔の設定を追加しました。

</details>

<details>
<summary>한국어</summary>

버전 번호를 재설정했습니다. WXT와 React 기반 Inspector에서 페이지, Dedicated Worker, SharedWorker의 WebSocket 메시지를 캡처하고 선택한 연결에서 시뮬레이션할 수 있습니다. 연결 필터와 정렬, 탭 ID, 대상 검색 간격 설정을 추가했습니다.

</details>

<details>
<summary>Español</summary>

Se reinició la numeración, manteniendo el Inspector con WXT y React. Captura WebSockets de páginas, Dedicated Workers y SharedWorkers y permite simular mensajes en la conexión seleccionada. Se añadieron filtros, ordenación, identificadores de pestaña e intervalos de búsqueda configurables.

</details>

<details>
<summary>Português (Brasil)</summary>

A numeração foi reiniciada, mantendo o Inspector em WXT e React. Ele captura WebSockets de páginas, Dedicated Workers e SharedWorkers e permite simular mensagens na conexão selecionada. Foram adicionados filtros, ordenação, IDs de abas e intervalos de busca configuráveis.

</details>

<details>
<summary>Français</summary>

La numérotation a été réinitialisée. L’Inspector basé sur WXT et React capture le trafic WebSocket des pages, Dedicated Workers et SharedWorkers et simule des messages sur la connexion sélectionnée. Ajout de filtres, du tri, des identifiants d’onglet et du réglage de l’intervalle de détection.

</details>

<details>
<summary>Deutsch</summary>

Die Versionsnummer wurde zurückgesetzt. Der Inspector auf Basis von WXT und React erfasst WebSocket-Verkehr von Seiten, Dedicated Workers und SharedWorkers und simuliert Nachrichten auf der ausgewählten Verbindung. Verbindungsfilter, Sortierung, Tab-IDs und ein einstellbares Suchintervall kamen hinzu.

</details>

## Earlier development versions · 早期开发版本

### 0.6.6 · 2026-09-02

[Version commit · 版本提交](https://github.com/TianJianJun0727/ycloud-websocket-inspector/commit/1a4e9a5a3fb74627d20c2e480b13ae04ec62bd10)

<details>
<summary>English</summary>

- Added local capture persistence and a virtualized frame table for browsing large captures.

</details>

<details>
<summary>简体中文</summary>

- 增加本地抓包记录持久化和虚拟化消息表格，便于查看大量消息。

</details>

<details>
<summary>繁體中文</summary>

新增本機持久化儲存及虛擬化訊框表格，方便瀏覽大量擷取記錄。

</details>

<details>
<summary>日本語</summary>

記録のローカル保存と仮想化フレーム表を追加し、大量のメッセージを閲覧しやすくしました。

</details>

<details>
<summary>한국어</summary>

캡처의 로컬 저장과 가상화된 프레임 표를 추가해 대량의 기록을 탐색할 수 있습니다.

</details>

<details>
<summary>Español</summary>

Se añadieron el almacenamiento local de capturas y una tabla de tramas virtualizada para consultar grandes volúmenes.

</details>

<details>
<summary>Português (Brasil)</summary>

Armazenamento local das capturas e tabela de quadros virtualizada para consultar grandes volumes.

</details>

<details>
<summary>Français</summary>

Ajout de la persistance locale des captures et d’une table de trames virtualisée pour parcourir de grands volumes.

</details>

<details>
<summary>Deutsch</summary>

Lokale Speicherung und eine virtualisierte Frame-Tabelle erleichtern das Durchsehen großer Aufzeichnungen.

</details>

### 0.5.6 · 2026-09-02

[Version commit · 版本提交](https://github.com/TianJianJun0727/ycloud-websocket-inspector/commit/6a8b43861a43693df6bbab9babd966dc75fab9d7)

<details>
<summary>English</summary>

- Improved the visibility of connections in the light theme.

</details>

<details>
<summary>简体中文</summary>

- 改善浅色主题下连接列表的可读性。

</details>

<details>
<summary>繁體中文</summary>

改善淺色主題下連線清單的可讀性。

</details>

<details>
<summary>日本語</summary>

ライトテーマで接続一覧を読みやすくしました。

</details>

<details>
<summary>한국어</summary>

밝은 테마에서 연결 목록의 가독성을 개선했습니다.

</details>

<details>
<summary>Español</summary>

Se mejoró la legibilidad de la lista de conexiones en el tema claro.

</details>

<details>
<summary>Português (Brasil)</summary>

Melhoria na legibilidade da lista de conexões no tema claro.

</details>

<details>
<summary>Français</summary>

Meilleure lisibilité de la liste des connexions avec le thème clair.

</details>

<details>
<summary>Deutsch</summary>

Die Verbindungsliste ist im hellen Design besser lesbar.

</details>

### 0.5.5 · 2026-09-01

[Version commit · 版本提交](https://github.com/TianJianJun0727/ycloud-websocket-inspector/commit/0a3d8cba60c0004f7e56696da3d67f4e6ef1311e)

<details>
<summary>English</summary>

- Introduced the Chromium SharedWorker WebSocket Inspector with a connection list and per-connection message inspection.

</details>

<details>
<summary>简体中文</summary>

- 初版 Chromium SharedWorker WebSocket 调试器，提供连接列表和按连接查看消息的功能。

</details>

<details>
<summary>繁體中文</summary>

推出 Chromium SharedWorker WebSocket Inspector，提供連線清單及各連線的訊息檢視。

</details>

<details>
<summary>日本語</summary>

Chromium の SharedWorker 向け WebSocket Inspector を導入し、接続一覧と接続別のメッセージ表示に対応しました。

</details>

<details>
<summary>한국어</summary>

Chromium SharedWorker용 WebSocket Inspector를 도입해 연결 목록과 연결별 메시지를 볼 수 있게 했습니다.

</details>

<details>
<summary>Español</summary>

Primera versión del Inspector de WebSockets de SharedWorkers en Chromium, con lista de conexiones y mensajes por conexión.

</details>

<details>
<summary>Português (Brasil)</summary>

Primeira versão do Inspector de WebSockets de SharedWorkers no Chromium, com lista de conexões e mensagens por conexão.

</details>

<details>
<summary>Français</summary>

Première version de l’Inspector WebSocket pour les SharedWorkers de Chromium, avec liste des connexions et lecture des messages par connexion.

</details>

<details>
<summary>Deutsch</summary>

Erste Version des WebSocket-Inspectors für Chromium-SharedWorkers mit Verbindungsliste und Nachrichtenansicht pro Verbindung.

</details>
