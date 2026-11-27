// Google Picker za izbor glavnog foldera (samo web verzija).
// Folder izabran ovde aplikacija sme da koristi uz `drive.file` dozvolu.
(function () {
  let loading = null;

  function loadPicker() {
    if (loading) return loading;
    loading = new Promise(function (resolve, reject) {
      const s = document.createElement('script');
      s.src = 'https://apis.google.com/js/api.js';
      s.onload = function () {
        gapi.load('picker', { callback: resolve, onerror: reject });
      };
      s.onerror = function () {
        loading = null;
        reject(new Error('Google Picker se nije učitao'));
      };
      document.head.appendChild(s);
    });
    return loading;
  }

  // Vraća {id, name} ili null ako je izbor otkazan.
  window.spremoPickFolder = async function (token, apiKey, appId, title) {
    await loadPicker();
    return new Promise(function (resolve) {
      const view = new google.picker.DocsView(google.picker.ViewId.FOLDERS)
        .setIncludeFolders(true)
        .setSelectFolderEnabled(true)
        .setMimeTypes('application/vnd.google-apps.folder');
      new google.picker.PickerBuilder()
        .addView(view)
        .setOAuthToken(token)
        .setDeveloperKey(apiKey)
        .setAppId(appId)
        .setTitle(title)
        .setCallback(function (data) {
          const action = data[google.picker.Response.ACTION];
          if (action === google.picker.Action.PICKED) {
            const doc = data[google.picker.Response.DOCUMENTS][0];
            resolve({ id: doc[google.picker.Document.ID], name: doc[google.picker.Document.NAME] });
          } else if (action === google.picker.Action.CANCEL) {
            resolve(null);
          }
        })
        .build()
        .setVisible(true);
    });
  };
})();
