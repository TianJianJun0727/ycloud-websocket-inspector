# Changelog · 更新日志

## 0.0.9 · 2026-12-03

<details>
<summary>简体中文</summary>

**交互优化**

- 移除消息筛选的重置按钮和 Esc 重置操作。

**问题修复**

- 统一工具栏图标按钮为 32 × 32 px，修复窄窗口裁切、导出按钮挤压和筛选角标数字显示不全。

</details>

<details>
<summary>繁體中文</summary>

**介面改善**

- 移除訊息篩選的重設按鈕和 Esc 重設操作。

**錯誤修正**

- 統一工具列圖示按鈕為 32 × 32 px，修正窄視窗裁切、匯出按鈕擠壓及篩選計數顯示不全。

</details>

<details>
<summary>English</summary>

**Improvements**

- Removed the message filter reset button and the Escape shortcut for resetting filters.

**Bug fixes**

- Standardized toolbar icon buttons at 32 × 32 px and fixed narrow-window clipping, the squeezed export menu button, and clipped filter counts.

</details>

<details>
<summary>日本語</summary>

**操作性の改善**

- メッセージの絞り込みをリセットするボタンと Esc キー操作を削除。

**不具合の修正**

- ツールバーのアイコンボタンを 32 × 32 px に統一し、狭いウィンドウでの表示切れ、エクスポートボタンの縮み、絞り込み件数の欠けを修正。

</details>

<details>
<summary>한국어</summary>

**사용성 개선**

- 메시지 필터 초기화 버튼과 Esc 초기화 동작을 제거했습니다.

**버그 수정**

- 도구 모음 아이콘 버튼을 32 × 32 px로 통일하고 좁은 창의 잘림, 내보내기 버튼 눌림, 필터 숫자 잘림을 수정했습니다.

</details>

<details>
<summary>Deutsch</summary>

**Verbesserungen**

- Die Schaltfläche und das Kürzel Esc zum Zurücksetzen der Nachrichtenfilter wurden entfernt.

**Fehlerbehebungen**

- Symbolschaltflächen sind nun 32 × 32 px groß. Abgeschnittene Inhalte in schmalen Fenstern, die gequetschte Exportschaltfläche und abgeschnittene Filterzahlen wurden korrigiert.

</details>

<details>
<summary>Español</summary>

**Mejoras**

- Se eliminaron el botón y el atajo Esc para restablecer los filtros de mensajes.

**Correcciones**

- Los botones con icono de la barra miden 32 × 32 px. Se corrigieron los recortes en ventanas estrechas, el botón del menú de exportación y los contadores de filtros.

</details>

<details>
<summary>Français</summary>

**Améliorations**

- Le bouton et le raccourci Échap de réinitialisation des filtres de messages ont été supprimés.

**Corrections**

- Les boutons à icône mesurent désormais 32 × 32 px. Correction des éléments tronqués en fenêtre étroite, du bouton du menu d’exportation et des compteurs de filtres.

</details>

<details>
<summary>Português (Brasil)</summary>

**Melhorias**

- Removidos o botão e o atalho Esc para redefinir os filtros de mensagens.

**Correções**

- Os botões com ícones da barra agora medem 32 × 32 px. Foram corrigidos cortes em janelas estreitas, o botão do menu de exportação comprimido e os contadores de filtros cortados.

</details>

## 0.0.8 · 2026-12-03

<details>
<summary>简体中文</summary>

**新功能**

- 左侧按活动状态整理连接。同一来源、同一地址的连续重连共用一行，显示最新状态。同地址的并发连接仍可分别查看。
- 消息时间线标出断开和重连的时间。已有搜索和方向筛选会随连接保留。
- 可将完整的文本帧带入模拟器，编辑后手动执行。
- 在窄面板中查看详情时，消息预览仍然可见。
- 可固定关键词和方向跨连接搜索，从匹配消息查看上下文并返回。点击重连次数可定位最近一次重连，查看距上次断开的时间。滚动阅读历史时会保留位置，点击新消息提示可恢复跟随。

**问题修复**

- 修复 Firefox 刷新时新页面在下次采集前立即建连，导致同地址连接被拆成两行的问题。
- Edge 在 Inspector 打开期间会主动发现新标签页。刷新页面时，旧页面的连接会及时标为已关闭。

</details>

<details>
<summary>繁體中文</summary>

**新功能**

- 左側依活動狀態整理連線。同一來源與位址的連續重連共用一列，顯示最新狀態。同時開啟的連線可分別查看。
- 訊息記錄標示中斷和重新連線的時間，並保留關鍵字與方向篩選。
- 可將完整的文字訊框帶入模擬器，編輯後手動執行。
- 在較窄的面板檢視詳細資料時，訊息預覽仍然可見。
- 可固定關鍵字與方向跨連線搜尋，查看符合條件訊息的前後文並返回。點選重連次數可跳至最近一次嘗試，查看距中斷的時間。捲動閱讀歷史時會保留位置，點選新訊息提示可回到最新訊息。

**錯誤修正**

- 修正 Firefox 重新整理分頁後，新頁面在下次擷取前立即建立連線，導致同一位址分成兩列的問題。
- 開啟 Inspector 後，Edge 會主動偵測新分頁。重新整理時，舊頁面的連線會及時標為已關閉。

</details>

<details>
<summary>English</summary>

**New features**

- Browse connections by activity. Sequential attempts from the same source to the same URL share one row showing the latest state. Concurrent sockets stay separate.
- See disconnects and reconnect attempts alongside captured messages. Search and direction filters carry over across attempts.
- Open a complete text frame as an editable simulator draft and run it when ready.
- Message previews remain visible when the details pane is open in a narrow window.
- Pin filters across connections, open a matching message in context and return to it. Select the reconnect count to jump to the latest attempt and see the time since disconnect. Reading older messages holds your place, with a shortcut back to live traffic.

**Bug fixes**

- Reloading a monitored Firefox tab now keeps sequential connections to the same URL together, even when the new page opens its socket before the next capture poll.
- Edge discovers newly opened tabs while the Inspector is open and retires sockets from the previous document on reload.

</details>

<details>
<summary>日本語</summary>

**新機能**

- 接続を状態別に表示します。同じ接続元から同じ URL への再接続は一行にまとめ、最新の状態を表示します。同時に開いている接続は個別に確認できます。
- 切断と再接続の時刻がメッセージ履歴に表示されます。検索条件と送受信の絞り込みは引き継がれます。
- テキストフレームの全文をシミュレーターの下書きに取り込み、編集してから実行できます。
- 狭いウィンドウで詳細を開いても、メッセージのプレビューを確認できます。
- 接続をまたいで絞り込みを固定でき、検索結果から前後のメッセージを確認して元の行に戻れます。再接続回数を押すと直近の試行と切断からの経過時間が表示されます。履歴を読む間は位置を保持し、新着から追従を再開できます。

**不具合修正**

- Firefox で再読み込み直後に接続した場合も、同じ URL への再接続が履歴で分かれなくなりました。
- Inspector の使用中に Edge で新しいタブを検出し、再読み込み時に古いページの接続を切断済みとして表示するようになりました。

</details>

<details>
<summary>한국어</summary>

**새 기능**

- 연결을 활동 상태별로 확인할 수 있습니다. 같은 출처에서 같은 URL로 순차적으로 재연결하면 한 행에 최신 상태가 표시됩니다. 동시 연결은 개별적으로 표시됩니다.
- 메시지 기록에서 연결이 끊긴 시각과 재연결을 시도한 시각을 확인할 수 있습니다. 검색어와 송수신 필터도 유지됩니다.
- 온전한 텍스트 프레임을 시뮬레이터 초안으로 열고 편집한 뒤 직접 실행할 수 있습니다.
- 좁은 창에서 상세 정보를 열어도 메시지 미리보기를 볼 수 있습니다.
- 연결을 바꿔도 필터를 고정하고 검색 결과의 앞뒤 메시지를 확인한 뒤 돌아갈 수 있습니다. 재연결 횟수를 누르면 최근 시도와 연결 종료 후 경과 시간이 표시됩니다. 이전 메시지를 읽는 동안 위치를 유지하며 새 메시지로 바로 이동할 수 있습니다.

**버그 수정**

- Firefox 탭을 새로 고친 직후 다음 수집 주기 전에 연결해도 같은 URL의 재연결이 두 행으로 나뉘지 않도록 수정했습니다.
- Inspector가 열려 있으면 Edge에서 새 탭을 감지하며, 새로 고침 시 이전 페이지의 연결을 종료된 상태로 표시합니다.

</details>

<details>
<summary>Deutsch</summary>

**Neue Funktionen**

- Die Liste gruppiert Verbindungen nach Aktivität. Aufeinanderfolgende Verbindungen derselben Quelle zur selben URL teilen eine Zeile mit dem aktuellen Status. Parallele Verbindungen bleiben einzeln sichtbar.
- Trennungen und erneute Verbindungsversuche erscheinen im Nachrichtenverlauf. Suchbegriff und Richtungsfilter bleiben erhalten.
- Vollständige Textframes lassen sich als Entwurf im Simulator öffnen, bearbeiten und manuell ausführen.
- Die Nachrichtenvorschau bleibt auch in schmalen Fenstern mit geöffnetem Detailbereich sichtbar.
- Filter lassen sich für mehrere Verbindungen anheften. Treffer können im Kontext geöffnet und wieder aufgerufen werden. Die Anzahl der Neuversuche führt zum letzten Versuch und zeigt die Zeit seit der Trennung. Beim Lesen älterer Nachrichten bleibt die Position erhalten.

**Fehlerbehebungen**

- Öffnet eine Firefox-Seite direkt nach dem Neuladen eine Verbindung, bleibt der Verlauf für dieselbe URL auch zwischen zwei Erfassungszyklen zusammen.
- Bei geöffnetem Inspector erkennt Edge neue Tabs und markiert Verbindungen des vorherigen Dokuments beim Neuladen als geschlossen.

</details>

<details>
<summary>Español</summary>

**Novedades**

- La lista agrupa las conexiones por actividad. Los intentos sucesivos desde el mismo origen a la misma URL comparten una fila con el estado actual. Las conexiones simultáneas se muestran por separado.
- El historial intercala las desconexiones y los intentos de reconexión con los mensajes y conserva los filtros de búsqueda y dirección.
- Puedes abrir una trama de texto completa como borrador del simulador, editarla y ejecutarla manualmente.
- La vista previa del mensaje sigue visible al abrir los detalles en una ventana estrecha.
- Fija los filtros al cambiar de conexión y abre un resultado en su contexto sin perderlo. El contador lleva al último intento de reconexión e indica el tiempo desde la desconexión. Al leer el historial, la posición se mantiene y puedes volver a los mensajes nuevos.

**Correcciones**

- Al recargar una pestaña de Firefox, las conexiones a la misma URL permanecen agrupadas aunque la página abra el socket antes de la siguiente lectura.
- Con el Inspector abierto, Edge detecta las pestañas nuevas y marca como cerradas las conexiones de la página anterior al recargarla.

</details>

<details>
<summary>Français</summary>

**Nouveautés**

- La liste regroupe les connexions par activité. Les tentatives successives depuis la même source vers la même URL occupent une ligne qui affiche leur dernier état. Les connexions simultanées restent distinctes.
- Les coupures et les tentatives de reconnexion apparaissent dans le fil des messages. Les filtres de recherche et de direction sont conservés.
- Ouvrez une trame de texte complète dans le simulateur, modifiez le brouillon puis lancez la simulation.
- L’aperçu des messages reste visible lorsque le volet de détails est ouvert dans une fenêtre étroite.
- Épinglez les filtres entre connexions, consultez le contexte d’un résultat puis retrouvez-le. Le compteur mène à la dernière tentative et indique le temps écoulé depuis la coupure. La lecture de l’historique conserve votre position avec un accès aux nouveaux messages.

**Correctifs**

- Dans Firefox, une connexion ouverte dès le rechargement de la page reste dans le même historique, même si elle précède le relevé suivant.
- Lorsque l’Inspector est ouvert, Edge détecte les nouveaux onglets et marque les connexions de la page précédente comme fermées au rechargement.

</details>

<details>
<summary>Português (Brasil)</summary>

**Novidades**

- A lista agrupa as conexões por atividade. Tentativas consecutivas da mesma origem para a mesma URL aparecem em uma linha com o estado atual. Conexões simultâneas aparecem separadamente.
- O histórico mostra quando a conexão caiu e quando houve uma nova tentativa. A busca e o filtro de direção são mantidos.
- Abra um quadro de texto completo como rascunho no simulador, edite o conteúdo e execute a simulação manualmente.
- A prévia das mensagens continua visível mesmo com o painel de detalhes aberto em uma janela estreita.
- Fixe os filtros ao trocar de conexão e veja o contexto de um resultado sem perder a seleção. O contador leva à última tentativa e mostra o tempo desde a desconexão. Ao ler o histórico, a posição é preservada e um atalho leva às novas mensagens.

**Correções**

- Ao recarregar uma aba no Firefox, conexões com a mesma URL continuam agrupadas mesmo quando a página abre o socket antes da próxima coleta.
- Com o Inspector aberto, o Edge detecta novas abas e marca as conexões da página anterior como encerradas ao recarregar.

</details>

## 0.0.7 · 2026-12-02

<details>
<summary>简体中文</summary>

**新功能**

- 焦点在连接或消息行时，按 `/` 跳到搜索框。筛选后显示匹配数与总数。在搜索框按 `Esc` 可同时清除关键词和方向筛选。
- 点击连接名称旁的链接图标，可查看并分别复制完整的 WebSocket 地址和来源页面或 Worker 地址。
- 按列表当前顺序导出符合筛选条件的全部消息。默认导出 JSON，也可选择每行一条消息的 NDJSON。

**文档**

- 使用指南补充了搜索快捷键、地址复制和两种导出格式的用法。

</details>

<details>
<summary>English</summary>

**New features**

- Press `/` on a connection or frame row to focus search. Filters show the matching and total counts. Press `Esc` in the search field to clear both the text and direction filters.
- Open the link beside the connection name to view and copy the full WebSocket URL and the URL of its page or Worker.
- Export all matching frames in display order. Choose JSON or newline-delimited JSON (NDJSON), with one frame per line.

**Documentation**

- The guide now covers search shortcuts, address copying and both export formats.

</details>

<details>
<summary>繁體中文</summary>

**新功能**

- 在連線或訊息列按 `/` 可跳至搜尋欄。篩選後顯示符合筆數與總數，在搜尋欄按 `Esc` 可清除文字與方向篩選。
- 點選連線名稱旁的連結圖示，可檢視並分別複製完整的 WebSocket 位址與來源頁面或 Worker 的位址。
- 依清單顯示順序匯出所有符合條件的訊息，可選擇 JSON 或每行一筆的 NDJSON。

**文件**

- 使用指南新增搜尋快捷鍵、複製位址與兩種匯出格式的說明。

</details>

<details>
<summary>日本語</summary>

**新機能**

- 接続行またはメッセージ行で `/` を押すと検索欄に移動します。絞り込み時は一致件数と総数を表示し、検索欄の `Esc` で文字列と方向の両方を解除できます。
- 接続名の横のリンクから WebSocket の完全な URL と接続元のページまたは Worker の URL を確認し、個別にコピーできます。
- 絞り込みに一致するすべてのメッセージを表示順に書き出します。JSON または 1 行 1 件の NDJSON を選べます。

**ドキュメント**

- ガイドに検索のショートカット、アドレスのコピー、2 種類の書き出し形式を追記しました。

</details>

<details>
<summary>한국어</summary>

**새 기능**

- 연결 또는 메시지 행에서 `/`를 누르면 검색창으로 이동합니다. 필터 적용 시 일치 건수와 전체 건수를 보여 주며 검색창에서 `Esc`를 누르면 텍스트와 방향 필터가 모두 해제됩니다.
- 연결 이름 옆의 링크에서 전체 WebSocket URL과 연결을 만든 페이지 또는 Worker의 URL을 확인하고 각각 복사할 수 있습니다.
- 필터와 일치하는 모든 메시지를 표시 순서대로 내보냅니다. JSON 또는 한 줄에 한 건씩 기록하는 NDJSON을 선택할 수 있습니다.

**문서**

- 사용 안내서에 검색 단축키, 주소 복사, 두 가지 내보내기 형식을 추가했습니다.

</details>

<details>
<summary>Deutsch</summary>

**Neue Funktionen**

- Mit `/` aus einer Verbindungs- oder Nachrichtenzeile ins Suchfeld springen. Beim Filtern werden Treffer- und Gesamtzahl angezeigt. Im Suchfeld setzt `Esc` Text- und Richtungsfilter zurück.
- Das Linksymbol neben dem Verbindungsnamen zeigt die vollständige WebSocket-URL und die URL der zugehörigen Seite oder des Workers. Beide lassen sich einzeln kopieren.
- Alle Treffer in Anzeigereihenfolge als JSON oder NDJSON mit einer Nachricht pro Zeile exportieren.

**Dokumentation**

- Die Anleitung beschreibt die Suchkürzel, das Kopieren von Adressen und beide Exportformate.

</details>

<details>
<summary>Español</summary>

**Novedades**

- Pulsa `/` en una fila de conexión o mensaje para ir al buscador. Al filtrar se muestran las coincidencias y el total. En el buscador, `Esc` borra los filtros de texto y dirección.
- El enlace junto al nombre de la conexión permite consultar y copiar por separado la URL completa del WebSocket y la de la página o el worker de origen.
- Exporta todos los mensajes que coincidan en el orden mostrado. Elige JSON o NDJSON, con un mensaje por línea.

**Documentación**

- La guía explica los atajos de búsqueda, la copia de direcciones y ambos formatos de exportación.

</details>

<details>
<summary>Français</summary>

**Nouveautés**

- Sur une ligne de connexion ou de message, `/` place le curseur dans la recherche. Le filtre indique le nombre de résultats et le total. Dans le champ de recherche, `Échap` efface les filtres de texte et de sens.
- Le lien à côté du nom de la connexion affiche l’URL complète du WebSocket et celle de la page ou du worker d’origine. Chacune peut être copiée séparément.
- Exportez tous les messages correspondant au filtre dans l’ordre affiché, au format JSON ou NDJSON avec un message par ligne.

**Documentation**

- Le guide présente les raccourcis de recherche, la copie des adresses et les deux formats d’export.

</details>

<details>
<summary>Português (Brasil)</summary>

**Novos recursos**

- Pressione `/` em uma linha de conexão ou mensagem para ir à busca. O filtro mostra a quantidade de resultados e o total. No campo de busca, `Esc` limpa os filtros de texto e direção.
- O link ao lado do nome da conexão mostra a URL completa do WebSocket e a URL da página ou do worker de origem. Cada endereço pode ser copiado separadamente.
- Exporte todas as mensagens que correspondem ao filtro na ordem exibida. Escolha JSON ou NDJSON, com uma mensagem por linha.

**Documentação**

- O guia explica os atalhos de busca, a cópia de endereços e os dois formatos de exportação.

</details>

## 0.0.6 · 2026-12-02

<details>
<summary>简体中文</summary>

**重构**

- Inspector 界面迁移到 Svelte 5 和 shadcn-svelte，沿用原有布局与操作方式。
- 统一使用 WXT 的扩展 API 和本地偏好存储。升级时自动迁移已有设置，之后只保存修改过的偏好。

**本地化**

- 按语种选用贴合春夏秋冬意境的短诗句，保留原有四季配图。

**文档**

- 隐私说明补充了 `storage` 权限的用途，包括在本机保存语言、主题和筛选偏好。

</details>

<details>
<summary>English</summary>

**Refactoring**

- Migrated the Inspector interface to Svelte 5 and shadcn-svelte while retaining its layout and controls.
- Consolidated extension APIs and preference storage with WXT. Existing settings migrate automatically, and subsequent writes save changed preferences only.

**Localization**

- Seasonal verses are drawn from each language’s own poetry. The original seasonal illustrations are retained.

**Documentation**

- The privacy policy explains how the `storage` permission saves language, theme and filter preferences locally.

</details>

<details>
<summary>繁體中文</summary>

**重構**

- Inspector 介面改用 Svelte 5 與 shadcn-svelte，保留原有版面與操作方式。
- 統一使用 WXT 的擴充功能 API 與本機偏好儲存。升級時自動移轉既有設定，後續僅儲存變更的偏好。

**在地化**

- 四季短詩依語言選自該語言的詩作，沿用原有四季插圖。

**文件**

- 隱私權政策補充 `storage` 權限如何在本機儲存語言、主題及篩選偏好。

</details>

<details>
<summary>日本語</summary>

**リファクタリング**

- Inspector の画面を Svelte 5 と shadcn-svelte に移行し、レイアウトと操作方法を引き継ぎました。
- 拡張機能 API と設定の保存を WXT に統一しました。以前の設定は自動で移行し、その後は変更した設定だけを保存します。

**ローカライズ**

- 各言語の詩から季節に合う短い一節を選びました。四季のイラストは従来のものを使用しています。

**ドキュメント**

- 言語、テーマ、絞り込みの設定を端末に保存する `storage` 権限の用途をプライバシーポリシーに追記しました。

</details>

<details>
<summary>한국어</summary>

**리팩터링**

- 기존 레이아웃과 조작 방식을 유지하면서 Inspector 화면을 Svelte 5와 shadcn-svelte로 이전했습니다.
- 확장 API와 설정 저장을 WXT로 통합했습니다. 기존 설정은 자동으로 이전하고 이후에는 변경된 값만 저장합니다.

**현지화**

- 언어별로 계절에 어울리는 짧은 시구를 골랐습니다. 사계절 그림은 그대로 유지했습니다.

**문서**

- 개인정보 처리방침에 언어, 테마, 필터 설정을 기기에 저장하는 `storage` 권한의 용도를 추가했습니다.

</details>

<details>
<summary>Deutsch</summary>

**Refactoring**

- Die Oberfläche wurde unter Beibehaltung von Layout und Bedienung auf Svelte 5 und shadcn-svelte umgestellt.
- Erweiterungs-APIs und Einstellungsspeicher wurden auf WXT vereinheitlicht. Vorhandene Einstellungen werden automatisch übernommen, danach werden nur Änderungen gespeichert.

**Lokalisierung**

- Die kurzen Jahreszeitenverse stammen aus der jeweiligen Sprachtradition. Die Illustrationen wurden beibehalten.

**Dokumentation**

- Die Datenschutzerklärung erläutert die Berechtigung `storage` zum lokalen Speichern von Sprache, Design und Filtern.

</details>

<details>
<summary>Español</summary>

**Refactorización**

- Se migró la interfaz a Svelte 5 y shadcn-svelte conservando la distribución y los controles.
- Se unificaron las API de la extensión y el almacenamiento de preferencias con WXT. Los ajustes existentes se migran automáticamente y después solo se guardan los modificados.

**Localización**

- Los versos de cada estación se eligieron entre poemas de cada idioma. Se conservaron las ilustraciones originales.

**Documentación**

- La política de privacidad explica el uso del permiso `storage` para guardar localmente el idioma, el tema y los filtros.

</details>

<details>
<summary>Français</summary>

**Refactorisation**

- L’interface a été migrée vers Svelte 5 et shadcn-svelte en conservant sa disposition et ses commandes.
- Les API de l’extension et le stockage des préférences ont été regroupés avec WXT. Les réglages existants sont repris automatiquement, puis seules les modifications sont enregistrées.

**Localisation**

- Les vers de saison sont issus de la poésie de chaque langue. Les illustrations d’origine sont conservées.

**Documentation**

- La politique de confidentialité précise que la permission `storage` sert à enregistrer localement la langue, le thème et les filtres.

</details>

<details>
<summary>Português (Brasil)</summary>

**Refatoração**

- A interface foi migrada para Svelte 5 e shadcn-svelte, mantendo a disposição e os controles.
- As APIs da extensão e o armazenamento das preferências foram unificados com WXT. As configurações existentes são migradas automaticamente e apenas as alterações são salvas depois.

**Localização**

- Os versos de cada estação foram escolhidos entre poemas de cada idioma. As ilustrações originais foram mantidas.

**Documentação**

- A política de privacidade explica o uso da permissão `storage` para salvar localmente o idioma, o tema e os filtros.

</details>

## 0.0.5 · 2026-12-02

<details>
<summary>简体中文</summary>

**新功能**

- 新增 Firefox 桌面版。授权当前站点后，可抓取页面及同源 HTTP(S) 脚本启动的 Dedicated Worker、SharedWorker 新连接的文本消息，并执行模拟操作。
- 模拟草稿按连接保留。可用方向键浏览消息、回车打开详情、Esc 返回原消息，空格或回车切换录制。

**体验优化**

- 设置按界面和连接偏好分组，可分别选择季节与明暗模式。筛选无匹配时显示专门提示。

**Bug 修复**

- 修复 Firefox 刷新页面时可能漏抓早期连接的问题，监听从标签页开始加载时启动。

**文档**

- 重写使用指南，说明 Firefox 抓包范围。点击插件版本号可打开多语言更新日志，设置内可打开使用指南。

</details>

<details>
<summary>English</summary>

**New features**

- Added Firefox desktop support. After granting site access, capture text on new connections from pages and from Dedicated Workers and SharedWorkers loaded from same-origin HTTP(S) scripts, and use the simulator on those connections.
- Simulator drafts are kept per connection. Use arrow keys to browse frames, Enter to open details, Esc to return, and Space or Enter to toggle recording.

**Usability improvements**

- Settings group appearance and connection preferences, with separate season and color mode choices. An empty search now shows a dedicated message.

**Bug fixes**

- Fixed missed early connections on Firefox reloads by starting the page listener when the tab begins loading.

**Documentation**

- Rewrote the user guide and documented Firefox capture limits. The version number opens the multilingual changelog, and settings link to the guide.

</details>

<details>
<summary>繁體中文</summary>

**新功能**

- 新增 Firefox 桌面版。授權目前網站後，可擷取頁面及載入同源 HTTP(S) 指令碼的 Dedicated Worker、SharedWorker 新連線的文字訊息，並進行模擬。
- 模擬草稿依連線保留。使用方向鍵瀏覽訊息、Enter 開啟詳情、Esc 返回原訊息，空白鍵或 Enter 可切換錄製。

**使用體驗改善**

- 設定依介面與連線偏好分組，可分別選擇季節與明暗模式。篩選無結果時顯示專屬提示。

**錯誤修正**

- 修正 Firefox 重新載入時可能漏記早期連線的問題，分頁開始載入時即啟動監聽。

**文件**

- 重寫使用指南並說明 Firefox 的擷取範圍。點選版本號可開啟多語言更新日誌，設定內可開啟指南。

</details>

<details>
<summary>日本語</summary>

**新機能**

- Firefox デスクトップ版を追加しました。サイトへのアクセスを許可すると、ページおよび同一オリジンの HTTP(S) スクリプトを使う Dedicated Worker・SharedWorker で新たに開いた接続のテキストを記録し、シミュレーターを使えます。
- シミュレーターの下書きを接続ごとに保持します。矢印キーで移動、Enter で詳細表示、Esc で元の行に戻り、スペースまたは Enter で記録を切り替えられます。

**操作性の改善**

- 設定を外観と接続に分け、季節とライト・ダークモードを個別に選べるようにしました。絞り込みで一致するメッセージがないときはその旨を表示します。

**不具合修正**

- Firefox でタブの読み込み開始時に監視を始め、再読み込み直後の接続を取りこぼす問題を修正しました。

**ドキュメント**

- 利用ガイドを書き直し、Firefox の記録対象を明記しました。バージョン番号から多言語の変更履歴、設定からガイドを開けます。

</details>

<details>
<summary>한국어</summary>

**새 기능**

- Firefox 데스크톱을 지원합니다. 사이트 접근을 허용하면 페이지와 동일 출처 HTTP(S) 스크립트로 실행된 Dedicated Worker 및 SharedWorker의 새 연결에서 텍스트 메시지를 캡처하고 시뮬레이션할 수 있습니다.
- 시뮬레이터 초안을 연결별로 보관합니다. 방향키로 메시지를 이동하고 Enter로 상세 정보를 열고 Esc로 돌아갈 수 있습니다. 스페이스 또는 Enter로 기록을 전환합니다.

**사용성 개선**

- 화면 설정과 연결 설정을 구분하고 계절과 밝기 모드를 따로 선택하도록 했습니다. 필터 결과가 없으면 별도로 표시합니다.

**버그 수정**

- Firefox에서 탭 로딩이 시작될 때부터 감시해 새로고침 직후 열린 연결이 누락되는 문제를 수정했습니다.

**문서**

- 사용 안내서를 다시 작성하고 Firefox 캡처 범위를 명시했습니다. 버전 번호에서 다국어 변경 내역을, 설정에서 안내서를 열 수 있습니다.

</details>

<details>
<summary>Deutsch</summary>

**Neue Funktionen**

- Unterstützung für Firefox Desktop hinzugefügt. Nach Freigabe der Website können Sie Textnachrichten neuer Verbindungen von Seiten sowie von Dedicated Workers und SharedWorkers mit HTTP(S)-Skripten desselben Ursprungs aufzeichnen und den Simulator verwenden.
- Der Simulator behält pro Verbindung einen Entwurf. Pfeiltasten wechseln die Nachricht, Enter öffnet Details und Esc führt zurück. Leertaste oder Enter schalten die Aufzeichnung um.

**Bedienung**

- Die Einstellungen trennen Ansicht und Verbindungen. Jahreszeit und Farbmodus lassen sich separat wählen. Bei leeren Filterergebnissen erscheint ein eigener Hinweis.

**Fehlerbehebungen**

- Der Listener startet in Firefox bereits beim Laden des Tabs, damit frühe Verbindungen beim Neuladen erfasst werden.

**Dokumentation**

- Die überarbeitete Anleitung erklärt den Erfassungsumfang in Firefox. Die Versionsnummer öffnet das mehrsprachige Änderungsprotokoll, die Einstellungen verlinken die Anleitung.

</details>

<details>
<summary>Español</summary>

**Novedades**

- Se añadió Firefox de escritorio. Tras autorizar el sitio, puedes capturar texto y usar el simulador en conexiones nuevas de páginas, Dedicated Workers y SharedWorkers que carguen scripts HTTP(S) del mismo origen.
- El simulador conserva un borrador por conexión. Usa las flechas para recorrer mensajes, Enter para abrir los detalles y Esc para volver. Espacio o Enter alternan la grabación.

**Mejoras de uso**

- Los ajustes separan apariencia y conexiones. La estación y el modo de color se eligen por separado. Si el filtro no encuentra mensajes, se muestra un aviso.

**Correcciones de errores**

- En Firefox la escucha comienza al iniciarse la carga de la pestaña para captar conexiones que antes se perdían al recargar.

**Documentación**

- Se reescribió la guía con los límites de captura de Firefox. El número de versión abre el historial multilingüe y los ajustes enlazan a la guía.

</details>

<details>
<summary>Français</summary>

**Nouveautés**

- Prise en charge de Firefox sur ordinateur. Avec l’autorisation du site, vous pouvez enregistrer le texte et utiliser le simulateur sur les nouvelles connexions des pages et des Dedicated Workers et SharedWorkers chargés depuis un script HTTP(S) de même origine.
- Le simulateur conserve un brouillon par connexion. Les flèches parcourent les messages, Entrée ouvre les détails et Échap ramène au message. Espace ou Entrée activent ou suspendent la capture.

**Ergonomie**

- Les réglages séparent apparence et connexions. La saison et le mode de couleur se règlent séparément. Un message signale un filtre sans résultat.

**Correctifs**

- Dans Firefox, l’écoute démarre dès le chargement de l’onglet pour enregistrer les connexions qui échappaient à la capture lors d’un rechargement.

**Documentation**

- Le guide a été réécrit et précise les limites de capture de Firefox. Le numéro de version ouvre le journal multilingue et les réglages donnent accès au guide.

</details>

<details>
<summary>Português (Brasil)</summary>

**Novos recursos**

- Adicionado suporte ao Firefox para computador. Após autorizar o site, é possível capturar texto e usar o simulador nas novas conexões de páginas e de Dedicated Workers e SharedWorkers que carregam scripts HTTP(S) da mesma origem.
- O simulador mantém um rascunho por conexão. Use as setas para percorrer mensagens, Enter para abrir detalhes e Esc para voltar. Espaço ou Enter alternam a gravação.

**Melhorias de usabilidade**

- As configurações separam aparência e conexões. A estação e o modo de cor podem ser escolhidos separadamente. Um aviso indica quando o filtro não encontra mensagens.

**Correções de bugs**

- No Firefox, a captura começa assim que a aba inicia o carregamento, corrigindo a perda de conexões abertas logo após recarregar.

**Documentação**

- O guia foi reescrito e explica os limites da captura no Firefox. O número da versão abre o histórico multilíngue e as configurações dão acesso ao guia.

</details>

## 0.0.4 · 2026-12-02

<details>
<summary>简体中文</summary>

**新功能**

- 界面支持简体中文、繁体中文、英语、日语、韩语、西班牙语、巴西葡萄牙语、法语和德语。默认跟随浏览器语言，手动切换会保留已选连接、抓包记录和模拟输入。

**重构**

- 使用 `@wxt-dev/i18n` 统一管理界面文案和扩展信息。

**文档**

- 补充语言切换说明和九种语言的 Edge 商店介绍。

</details>

<details>
<summary>English</summary>

**New features**

- The Inspector supports English, Simplified and Traditional Chinese, Japanese, Korean, Spanish, Brazilian Portuguese, French and German. It follows the browser language. Switching manually preserves the selected connection, captured frames and simulator input.

**Refactoring**

- The interface and extension metadata share a translation catalog managed by `@wxt-dev/i18n`.

**Documentation**

- Added language-switching instructions and Edge store descriptions in all nine languages.

</details>

<details>
<summary>繁體中文</summary>

**新功能**

- 介面支援繁體中文、簡體中文、英文、日文、韓文、西班牙文、巴西葡萄牙文、法文與德文。預設跟隨瀏覽器語言，手動切換會保留所選連線、擷取紀錄與模擬輸入。

**重構**

- 透過 `@wxt-dev/i18n` 統一管理介面文字與擴充功能資訊。

**文件**

- 新增語言切換說明與九種語言的 Edge 商店介紹。

</details>

<details>
<summary>日本語</summary>

**新機能**

- 日本語、英語、簡体字・繁体字中国語、韓国語、スペイン語、ブラジルポルトガル語、フランス語、ドイツ語に対応しました。初期状態ではブラウザーの言語に従い、手動で切り替えても接続の選択、記録、入力中の模擬メッセージを保持します。

**リファクタリング**

- 画面と拡張機能情報の翻訳を `@wxt-dev/i18n` で一元管理するようにしました。

**ドキュメント**

- 言語の切り替え方と、9 言語の Edge ストア向け説明を追加しました。

</details>

<details>
<summary>한국어</summary>

**새 기능**

- 한국어, 영어, 중국어 간체·번체, 일본어, 스페인어, 브라질 포르투갈어, 프랑스어, 독일어를 지원합니다. 기본값은 브라우저 언어이며 수동으로 변경해도 선택한 연결, 캡처 기록, 시뮬레이터 입력이 유지됩니다.

**리팩터링**

- `@wxt-dev/i18n`으로 인터페이스 문구와 확장 기능 정보의 번역을 통합했습니다.

**문서**

- 언어 전환 방법과 9개 언어로 된 Edge 스토어 소개를 추가했습니다.

</details>

<details>
<summary>Deutsch</summary>

**Neue Funktionen**

- Die Oberfläche unterstützt Deutsch, Englisch, vereinfachtes und traditionelles Chinesisch, Japanisch, Koreanisch, Spanisch, brasilianisches Portugiesisch und Französisch. Sie folgt der Browsersprache. Beim manuellen Wechsel bleiben Verbindungsauswahl, Aufzeichnungen und Simulatoreingabe erhalten.

**Refactoring**

- Oberfläche und Erweiterungsinformationen verwenden einen gemeinsamen Übersetzungskatalog mit `@wxt-dev/i18n`.

**Dokumentation**

- Anleitung zum Sprachwechsel und Edge-Store-Beschreibungen in allen neun Sprachen ergänzt.

</details>

<details>
<summary>Español</summary>

**Novedades**

- La interfaz admite español, inglés, chino simplificado y tradicional, japonés, coreano, portugués de Brasil, francés y alemán. Sigue el idioma del navegador. Un cambio manual conserva la conexión elegida, la captura y el texto del simulador.

**Refactorización**

- La interfaz y la información de la extensión comparten un catálogo de traducciones con `@wxt-dev/i18n`.

**Documentación**

- Se añadieron instrucciones para cambiar el idioma y descripciones para la tienda de Edge en los nueve idiomas.

</details>

<details>
<summary>Français</summary>

**Nouveautés**

- L’interface est disponible en français, anglais, chinois simplifié et traditionnel, japonais, coréen, espagnol, portugais du Brésil et allemand. Elle suit la langue du navigateur. Un changement manuel conserve la sélection, les messages capturés et la saisie du simulateur.

**Refactorisation**

- L’interface et les informations de l’extension partagent un catalogue de traductions géré par `@wxt-dev/i18n`.

**Documentation**

- Ajout des instructions de changement de langue et des descriptions pour la boutique Edge dans les neuf langues.

</details>

<details>
<summary>Português (Brasil)</summary>

**Novos recursos**

- A interface está disponível em português do Brasil, inglês, chinês simplificado e tradicional, japonês, coreano, espanhol, francês e alemão. Por padrão, segue o idioma do navegador. A troca manual preserva a conexão selecionada, a captura e o texto do simulador.

**Refatoração**

- A interface e os dados da extensão passaram a compartilhar um catálogo de traduções com `@wxt-dev/i18n`.

**Documentação**

- Adicionadas instruções para trocar o idioma e descrições para a loja do Edge nos nove idiomas.

</details>

## 0.0.3 · 2026-12-02

<details>
<summary>简体中文</summary>

**Bug 修复**

- 改善打开 Inspector 后多个标签页反复刷新、重连时的稳定性。新连接在创建时登记，关闭后释放引用，避免每次建连都扫描堆。
- 修正 Worker 类型识别。调试目标断开时，尚未收发消息的连接仍保留在列表中。

**文档**

- 说明了抓包记录和模拟操作如何对应到同一条 WebSocket 连接。

</details>

<details>
<summary>English</summary>

**Bug fixes**

- Improved stability when several tabs reload and reconnect with the Inspector open. Sockets are registered when created and their references released on close, avoiding a heap scan on every connection.
- Fixed Worker type detection. Connections with no frames remain in the list when their debugging target detaches.

**Documentation**

- Documented how captures and simulation actions are matched to the same socket.

</details>

<details>
<summary>繁體中文</summary>

**錯誤修正**

- 改善 Inspector 開啟時多個分頁反覆重新載入及重連的穩定性。連線建立時直接登記，關閉時釋放參照，省去每次建連時的堆積掃描。
- 修正 Worker 類型辨識。偵錯目標中斷時，尚未收發訊息的連線仍保留在清單中。

**文件**

- 說明擷取紀錄和模擬操作如何對應到同一條連線。

</details>

<details>
<summary>日本語</summary>

**不具合修正**

- Inspector を開いて複数タブを繰り返し再読み込み・再接続する際の安定性を改善しました。接続の生成時に登録し、切断時に参照を解放することで、毎回のヒープ走査を省きます。
- Worker の種類の判定を修正しました。デバッグ対象が切り離されても、まだメッセージを送受信していない接続は一覧に残ります。

**ドキュメント**

- 記録とシミュレーション操作を同じ接続に対応付ける仕組みを説明しました。

</details>

<details>
<summary>한국어</summary>

**버그 수정**

- Inspector가 열린 상태에서 여러 탭을 반복해서 새로고침하거나 재연결할 때의 안정성을 개선했습니다. 연결 생성 시 등록하고 종료 시 참조를 해제해 매번 힙을 검색하는 작업을 없앴습니다.
- Worker 유형 판별을 수정했습니다. 디버깅 대상이 분리되어도 송수신 기록이 없는 연결이 목록에 남습니다.

**문서**

- 캡처 기록과 시뮬레이션 작업을 같은 소켓에 연결하는 방식을 설명했습니다.

</details>

<details>
<summary>Deutsch</summary>

**Fehlerbehebungen**

- Mehrere Tabs lassen sich bei geöffnetem Inspector stabiler neu laden und erneut verbinden. Sockets werden beim Anlegen registriert und ihre Referenzen beim Schließen freigegeben. Die Heap-Suche bei jeder neuen Verbindung entfällt.
- Die Erkennung der Worker-Typen wurde korrigiert. Verbindungen ohne Nachrichten bleiben sichtbar, wenn ihr Debug-Ziel getrennt wird.

**Dokumentation**

- Die Anleitung erklärt die Zuordnung von Aufzeichnungen und Simulatoraktionen zum selben Socket.

</details>

<details>
<summary>Español</summary>

**Correcciones de errores**

- Se mejoró la estabilidad al recargar o reconectar varias pestañas con el Inspector abierto. Cada conexión se registra al crearse y su referencia se libera al cerrarse, sin recorrer toda la memoria en cada apertura.
- Se corrigió la identificación de los tipos de worker. Las conexiones sin mensajes siguen en la lista cuando se desconecta su objetivo de depuración.

**Documentación**

- La guía explica cómo se asocian las capturas y las acciones del simulador a una misma conexión.

</details>

<details>
<summary>Français</summary>

**Correctifs**

- Les rechargements et reconnexions de plusieurs onglets sont plus stables lorsque l’Inspector est ouvert. Les connexions sont enregistrées à leur création et leur référence est libérée à la fermeture, ce qui évite de parcourir le tas à chaque ouverture.
- Correction de la détection du type de worker. Les connexions sans message restent dans la liste lorsque leur cible de débogage se détache.

**Documentation**

- Le guide explique comment les captures et les actions du simulateur sont associées à la même connexion.

</details>

<details>
<summary>Português (Brasil)</summary>

**Correções de bugs**

- Maior estabilidade ao recarregar ou reconectar várias abas com o Inspector aberto. As conexões são registradas na criação e suas referências são liberadas no fechamento, dispensando a varredura do heap a cada nova conexão.
- Corrigida a identificação dos tipos de worker. Conexões sem mensagens continuam na lista quando o alvo de depuração é desconectado.

**Documentação**

- O guia explica como as capturas e as ações do simulador são associadas à mesma conexão.

</details>

## 0.0.2 · 2026-09-07

<details>
<summary>简体中文</summary>

**新功能**

- 模拟面板区分客户端与服务端事件。可主动关闭真实连接，也可向应用模拟服务端关闭、客户端错误或服务端错误。

**体验优化**

- 选中连接后才显示消息并启用模拟。改进四季主题在明暗模式下的控件对比度，并放大工具栏图标。

**重构**

- 统一消息模拟的执行流程，让各类操作使用相同的连接定位逻辑。

**Bug 修复**

- 修复多个调试会话同时运行时的连接处理问题。

**文档**

- 补充中英文商店说明和隐私政策。

</details>

<details>
<summary>English</summary>

**New features**

- The simulator distinguishes client and server events. Close the actual connection or simulate a server close, a client error or a server error.

**Usability improvements**

- Select a connection to display messages and enable simulation. Seasonal themes have clearer controls in light and dark modes, and the toolbar icon is larger.

**Refactoring**

- Simulation actions now share the same execution path for locating the selected socket.

**Bug fixes**

- Fixed connection handling when multiple debugger sessions run concurrently.

**Documentation**

- Added English and Chinese store descriptions and a privacy policy.

</details>

<details>
<summary>繁體中文</summary>

**新功能**

- 模擬器區分用戶端與伺服器事件。可主動關閉實際連線，或模擬伺服器關閉、用戶端錯誤及伺服器錯誤。

**使用體驗改善**

- 選取連線後才顯示訊息並啟用模擬。改善四季主題在明暗模式下的控制項對比度，並放大工具列圖示。

**重構**

- 各種模擬操作共用執行流程，以相同邏輯找到所選連線。

**錯誤修正**

- 修正多個偵錯工作階段同時執行時的連線處理問題。

**文件**

- 新增中英文商店說明與隱私權政策。

</details>

<details>
<summary>日本語</summary>

**新機能**

- シミュレーターでクライアント側とサーバー側のイベントを分けました。実際の接続を閉じる操作に加え、サーバーからの切断通知や双方のエラーを模擬できます。

**操作性の改善**

- 接続を選ぶとメッセージ表示とシミュレーションが有効になります。四季のテーマでライト・ダーク両モードの操作部を見やすくし、ツールバーのアイコンを大きくしました。

**リファクタリング**

- 各シミュレーション操作が対象の接続を特定する処理を共通化しました。

**不具合修正**

- 複数のデバッグセッションを同時に使う際の接続処理を修正しました。

**ドキュメント**

- 英語・中国語のストア説明とプライバシーポリシーを追加しました。

</details>

<details>
<summary>한국어</summary>

**새 기능**

- 시뮬레이터에서 클라이언트와 서버 이벤트를 구분합니다. 실제 연결을 종료하거나 서버 측 종료, 클라이언트 오류, 서버 오류를 모의할 수 있습니다.

**사용성 개선**

- 연결을 선택하면 메시지가 표시되고 시뮬레이터가 활성화됩니다. 계절 테마의 밝은 모드와 어두운 모드에서 버튼을 쉽게 구분하도록 대비를 높이고 도구 모음 아이콘을 키웠습니다.

**리팩터링**

- 모든 시뮬레이션 작업에서 대상 소켓을 찾는 절차를 통합했습니다.

**버그 수정**

- 여러 디버깅 세션이 동시에 실행될 때의 연결 처리 문제를 수정했습니다.

**문서**

- 영어와 중국어 스토어 소개 및 개인정보 처리방침을 추가했습니다.

</details>

<details>
<summary>Deutsch</summary>

**Neue Funktionen**

- Der Simulator unterscheidet Client- und Serverereignisse. Sie können die Verbindung tatsächlich schließen oder eine Schließmeldung des Servers sowie Fehler auf Client- oder Serverseite simulieren.

**Bedienung**

- Nach Auswahl einer Verbindung erscheinen deren Nachrichten und der Simulator wird aktiv. Die Bedienelemente der Jahreszeitendesigns sind im Hell- und Dunkelmodus besser erkennbar. Das Symbol in der Symbolleiste ist größer.

**Refactoring**

- Alle Simulatoraktionen verwenden denselben Ablauf, um die ausgewählte Verbindung zu finden.

**Fehlerbehebungen**

- Die Verbindungsverwaltung bei gleichzeitigen Debug-Sitzungen wurde korrigiert.

**Dokumentation**

- Store-Beschreibungen auf Englisch und Chinesisch sowie eine Datenschutzerklärung ergänzt.

</details>

<details>
<summary>Español</summary>

**Novedades**

- El simulador distingue los eventos del cliente y del servidor. Permite cerrar la conexión real o simular un cierre del servidor y errores del cliente o del servidor.

**Mejoras de uso**

- Selecciona una conexión para ver sus mensajes y activar el simulador. Los controles de los temas estacionales se distinguen mejor en modo claro y oscuro, y el icono de la barra de herramientas es más grande.

**Refactorización**

- Las acciones del simulador comparten el mismo procedimiento para localizar la conexión elegida.

**Correcciones de errores**

- Se corrigió la gestión de conexiones cuando hay varias sesiones de depuración simultáneas.

**Documentación**

- Se añadieron descripciones de la tienda en inglés y chino y una política de privacidad.

</details>

<details>
<summary>Français</summary>

**Nouveautés**

- Le simulateur distingue les événements du client et du serveur. Vous pouvez fermer la connexion réelle ou simuler une fermeture côté serveur et des erreurs côté client ou serveur.

**Ergonomie**

- Sélectionnez une connexion pour afficher ses messages et activer le simulateur. Les commandes des thèmes saisonniers sont plus lisibles en mode clair et sombre et l’icône de la barre d’outils a été agrandie.

**Refactorisation**

- Les actions du simulateur utilisent une procédure commune pour retrouver la connexion sélectionnée.

**Correctifs**

- Correction de la gestion des connexions lorsque plusieurs sessions de débogage sont actives.

**Documentation**

- Ajout de descriptions en anglais et en chinois pour la boutique et d’une politique de confidentialité.

</details>

<details>
<summary>Português (Brasil)</summary>

**Novos recursos**

- O simulador distingue eventos do cliente e do servidor. Você pode encerrar a conexão real ou simular um encerramento pelo servidor e erros do cliente ou do servidor.

**Melhorias de usabilidade**

- Selecione uma conexão para ver as mensagens e ativar o simulador. Os controles dos temas sazonais ficaram mais visíveis nos modos claro e escuro, e o ícone da barra de ferramentas foi ampliado.

**Refatoração**

- As ações do simulador usam o mesmo procedimento para localizar a conexão selecionada.

**Correções de bugs**

- Corrigido o gerenciamento de conexões quando várias sessões de depuração estão ativas ao mesmo tempo.

**Documentação**

- Adicionadas descrições da loja em inglês e chinês e uma política de privacidade.

</details>

## 0.0.1 · 2026-09-03

<details>
<summary>简体中文</summary>

**新功能**

- 在 Chromium 浏览器中抓取页面、Dedicated Worker 和 SharedWorker 的 WebSocket 消息。通过标签页 ID 区分来源，可筛选、排序连接，调整自动扫描间隔。
- 按连接查看收发记录，支持关键词和正则搜索、跟随最新消息、暂停记录和导出 JSON。
- 可向选中的连接发送消息，也可模拟接收消息，观察应用如何响应。

**文档**

- 使用说明介绍了本地安装、抓包操作和记录的存储位置。

</details>

<details>
<summary>English</summary>

**New features**

- Capture WebSocket messages from pages, Dedicated Workers and SharedWorkers in Chromium. Identify connections by tab ID, filter or sort the list, and adjust the scan interval.
- Inspect sent and received messages per connection. Search by text or regular expression, follow new messages, pause recording and export JSON.
- Send a message on a selected connection or simulate an incoming message to see how the application responds.

**Documentation**

- The guide covers local installation, capture controls and where recordings are stored.

</details>

<details>
<summary>繁體中文</summary>

**新功能**

- 在 Chromium 瀏覽器中擷取頁面、Dedicated Worker 與 SharedWorker 的 WebSocket 訊息。可依分頁 ID 辨識來源、篩選或排序連線，並調整掃描間隔。
- 依連線查看收發紀錄，支援文字與正規表示式搜尋、跟隨最新訊息、暫停錄製及匯出 JSON。
- 可透過選取的連線傳送訊息，或模擬接收訊息以觀察應用程式的反應。

**文件**

- 使用指南說明本機安裝、擷取操作及紀錄的儲存位置。

</details>

<details>
<summary>日本語</summary>

**新機能**

- Chromium でページ、Dedicated Worker、SharedWorker の WebSocket メッセージを記録できます。タブ ID で接続元を見分け、接続一覧の絞り込みや並べ替え、スキャン間隔の変更ができます。
- 接続ごとに送受信を表示します。文字列・正規表現での検索、新着の追跡、記録の一時停止、JSON の書き出しに対応しました。
- 選択した接続でメッセージを送信したり、受信を模擬してアプリの反応を確認したりできます。

**ドキュメント**

- ガイドにローカルでのインストール方法、記録の操作と保存先を記載しました。

</details>

<details>
<summary>한국어</summary>

**새 기능**

- Chromium에서 페이지, Dedicated Worker, SharedWorker의 WebSocket 메시지를 캡처합니다. 탭 ID로 출처를 구분하고 연결을 필터링하거나 정렬하며 검색 주기를 조절할 수 있습니다.
- 연결별로 송수신 기록을 확인할 수 있습니다. 텍스트 및 정규식 검색, 최신 메시지 따라가기, 기록 일시 정지, JSON 내보내기를 지원합니다.
- 선택한 연결로 메시지를 보내거나 메시지 수신을 모의하여 앱의 반응을 확인할 수 있습니다.

**문서**

- 사용 안내서에 로컬 설치 방법, 캡처 조작법, 기록 저장 위치를 추가했습니다.

</details>

<details>
<summary>Deutsch</summary>

**Neue Funktionen**

- WebSocket-Nachrichten aus Seiten, Dedicated Workers und SharedWorkers in Chromium aufzeichnen. Tab-IDs zeigen die Herkunft. Die Verbindungsliste lässt sich filtern und sortieren, das Suchintervall ist einstellbar.
- Gesendete und empfangene Nachrichten pro Verbindung anzeigen, nach Text oder regulärem Ausdruck suchen, neuen Nachrichten folgen, die Aufzeichnung pausieren und als JSON exportieren.
- Eine Nachricht über die ausgewählte Verbindung senden oder den Empfang simulieren, um die Reaktion der Anwendung zu prüfen.

**Dokumentation**

- Die Anleitung beschreibt lokale Installation, Aufzeichnung und Speicherort der Daten.

</details>

<details>
<summary>Español</summary>

**Novedades**

- Captura mensajes WebSocket de páginas, Dedicated Workers y SharedWorkers en Chromium. Identifica las conexiones por pestaña, filtra u ordena la lista y ajusta el intervalo de detección.
- Consulta los mensajes enviados y recibidos por conexión. Busca por texto o expresión regular, sigue los mensajes nuevos, pausa la captura y exporta a JSON.
- Envía mensajes por la conexión seleccionada o simula una recepción para observar la respuesta de la aplicación.

**Documentación**

- La guía explica la instalación local, los controles de captura y dónde se guardan los registros.

</details>

<details>
<summary>Français</summary>

**Nouveautés**

- Enregistrez les messages WebSocket des pages, Dedicated Workers et SharedWorkers dans Chromium. Repérez les connexions par onglet, filtrez ou triez la liste et réglez l’intervalle de détection.
- Consultez les messages envoyés et reçus par connexion. Recherchez du texte ou une expression régulière, suivez les nouveaux messages, suspendez la capture et exportez en JSON.
- Envoyez un message sur la connexion sélectionnée ou simulez une réception pour observer la réaction de l’application.

**Documentation**

- Le guide présente l’installation locale, les commandes de capture et l’emplacement des enregistrements.

</details>

<details>
<summary>Português (Brasil)</summary>

**Novos recursos**

- Capture mensagens WebSocket de páginas, Dedicated Workers e SharedWorkers no Chromium. Identifique as conexões por aba, filtre ou ordene a lista e ajuste o intervalo de detecção.
- Consulte mensagens enviadas e recebidas por conexão. Pesquise por texto ou expressão regular, acompanhe novas mensagens, pause a captura e exporte em JSON.
- Envie uma mensagem pela conexão selecionada ou simule o recebimento para observar a resposta do aplicativo.

**Documentação**

- O guia explica a instalação local, os controles de captura e onde os registros são armazenados.

</details>
