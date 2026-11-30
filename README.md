# Getting Started with Create React App

This project was bootstrapped with [Create React App](https://github.com/facebook/create-react-app).

## Available Scripts

In the project directory, you can run:

### `npm start`

Runs the app in the development mode.\
Open [http://localhost:3000](http://localhost:3000) to view it in the browser.

The page will reload if you make edits.\
You will also see any lint errors in the console.

### `npm test`

Launches the test runner in the interactive watch mode.\
See the section about [running tests](https://facebook.github.io/create-react-app/docs/running-tests) for more information.

### `npm run build`

Builds the app for production to the `build` folder.\
It correctly bundles React in production mode and optimizes the build for the best performance.

The build is minified and the filenames include the hashes.\
Your app is ready to be deployed!

See the section about [deployment](https://facebook.github.io/create-react-app/docs/deployment) for more information.

### `npm run eject`

**Note: this is a one-way operation. Once you `eject`, you can’t go back!**

If you aren’t satisfied with the build tool and configuration choices, you can `eject` at any time. This command will remove the single build dependency from your project.

Instead, it will copy all the configuration files and the transitive dependencies (webpack, Babel, ESLint, etc) right into your project so you have full control over them. All of the commands except `eject` will still work, but they will point to the copied scripts so you can tweak them. At this point you’re on your own.

You don’t have to ever use `eject`. The curated feature set is suitable for small and middle deployments, and you shouldn’t feel obligated to use this feature. However we understand that this tool wouldn’t be useful if you couldn’t customize it when you are ready for it.

## Learn More

You can learn more in the [Create React App documentation](https://facebook.github.io/create-react-app/docs/getting-started).

To learn React, check out the [React documentation](https://reactjs.org/).



## Düğün davetiyesi

Davetiyeyi, sitenin alan adına `/dugun-davetiyesi` ekleyerek paylaşabilirsiniz. Portföy menüsünde bağlantısı yoktur; adresi bilen herkes sayfayı açabilir. Derleme davetiyeyi `build\dugun-davetiyesi` altına kopyalar. Mevcut FTP yayınında bu dizinin `index.html` dosyası sunulur.

### Hatıra defterini açma

1. Supabase'te bir proje oluşturun. Data API açık ve `public` şeması API'de erişilebilir olmalı.
2. **SQL Editor** bölümünde [wedding-guestbook.sql](./supabase/wedding-guestbook.sql) dosyasını bir kez çalıştırın.
3. Dashboard'da **Connect** veya **Settings → API Keys** bölümünden proje URL'sini (`https://<project-ref>.supabase.co`) ve **publishable key** değerini (`sb_publishable_...`) alın. [Davetiyenin HTML dosyasında](./public/dugun-davetiyesi/index.html) `data-supabase-url` ve `data-supabase-key` alanlarına bunları yazın. `service_role`, `sb_secret_...` veya veritabanı parolası kullanmayın.
4. Güncel dosyalar yayımlandıktan sonra bir deneme notu gönderin. Bu not siz onaylayana kadar davetiyede görünmemeli.

### Notları yayımlama ve silme

Supabase Dashboard'da **Table Editor → `wedding_guestbook`** tablosunu açın:

- **Yayımla:** Bekleyen notun `status` hücresini `pending` yerine `approved` yapıp kaydedin.
- **Sil:** İlgili satırı seçip **Delete row** ile silin. Bu işlem notu kalıcı olarak kaldırır.

Değişiklikler misafir davetiyeyi yeniden açtığında görünür; tekrar yayın yapmanız gerekmez. Misafirler notları düzenleyemez, onaylayamaz veya silemez. Onay, istenmeyen notların yayımlanmasını önler; gönderim tarafında CAPTCHA veya özel bir hız sınırı yoktur.

### Yerelde kontrol

`npm run build` çalıştırın. Ardından `npx serve build --listen tcp://127.0.0.1:4173` ile derlenmiş siteyi açıp `http://127.0.0.1:4173/dugun-davetiyesi` adresini ziyaret edin. Supabase ayarları boşken yalnızca hatıra defteri kapalı kalır.