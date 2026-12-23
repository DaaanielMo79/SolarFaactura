package com.solarfactura.app

import android.annotation.SuppressLint
import android.app.Activity
import android.app.AlertDialog
import android.content.ClipData
import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Matrix
import android.graphics.pdf.PdfRenderer
import android.os.ParcelFileDescriptor
import com.google.mlkit.vision.common.InputImage
import com.google.mlkit.vision.text.TextRecognition
import com.google.mlkit.vision.text.latin.TextRecognizerOptions
import com.google.android.gms.tasks.Tasks
import android.media.ExifInterface
import android.net.Uri
import android.util.Base64
import java.io.ByteArrayOutputStream
import android.os.Bundle
import android.os.Build
import android.provider.DocumentsContract
import android.widget.Toast
import java.io.File
import java.io.FileOutputStream
import android.print.PrintAttributes
import android.print.PrintManager
import android.print.PrintDocumentAdapter
import android.print.PrintDocumentInfo
import android.os.CancellationSignal
import android.print.PageRange
import androidx.core.content.FileProvider
import android.webkit.JavascriptInterface
import android.webkit.JsResult
import android.webkit.WebChromeClient
import android.webkit.ValueCallback
import android.webkit.WebView
import android.webkit.WebViewClient
import com.google.android.gms.auth.api.identity.AuthorizationRequest
import com.google.android.gms.auth.api.identity.Identity
import com.google.android.gms.common.api.ApiException
import com.google.android.gms.common.api.Scope
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL
import kotlin.concurrent.thread

class MainActivity : Activity() {
    private lateinit var web: WebView
    private var tokenOk: ((String) -> Unit)? = null
    private var tokenErr: ((String) -> Unit)? = null
    private var pickKey = ""
    private var pendingBackup = ""
    private var fileCb: ValueCallback<Array<Uri>>? = null

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        web = WebView(this)
        setContentView(web)
        web.settings.javaScriptEnabled = true
        web.settings.domStorageEnabled = true
        web.settings.allowFileAccess = true
        web.settings.allowContentAccess = false
        web.settings.allowFileAccessFromFileURLs = false
        web.settings.allowUniversalAccessFromFileURLs = false
        web.settings.javaScriptCanOpenWindowsAutomatically = false
        web.settings.setSupportMultipleWindows(false)
        web.settings.mixedContentMode = android.webkit.WebSettings.MIXED_CONTENT_NEVER_ALLOW
        web.addJavascriptInterface(Bridge(), "Android")
        web.webViewClient = object : WebViewClient() {
            override fun shouldOverrideUrlLoading(view: WebView, request: android.webkit.WebResourceRequest): Boolean {
                val target = request.url
                val value = target.toString()
                if (value.startsWith("file:///android_asset/")) return false
                if (target.scheme == "https" || target.scheme == "http") {
                    try { startActivity(Intent(Intent.ACTION_VIEW, target)) } catch (_: Exception) {}
                    return true
                }
                return true
            }
            override fun onPageFinished(view: WebView, url: String) {
                // Conecta imprimir/compartir de la web con funciones nativas
                view.evaluateJavascript(
                    "window.print=function(){Android.print()};" +
                    "navigator.share=function(d){Android.share(d.text||'');return Promise.resolve()};", null)
            }
        }
        web.webChromeClient = object : WebChromeClient() {
            override fun onShowFileChooser(w: WebView, cb: ValueCallback<Array<Uri>>, p: FileChooserParams): Boolean {
                fileCb?.onReceiveValue(null)
                fileCb = cb
                val i = Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType("image/*")
                startActivityForResult(Intent.createChooser(i, "Elegir logo"), 1)
                return true
            }
            override fun onJsAlert(v: WebView, u: String, m: String, r: JsResult): Boolean {
                AlertDialog.Builder(this@MainActivity).setMessage(m)
                    .setPositiveButton("OK") { _, _ -> r.confirm() }
                    .setOnCancelListener { r.cancel() }.show()
                return true
            }
            override fun onJsConfirm(v: WebView, u: String, m: String, r: JsResult): Boolean {
                AlertDialog.Builder(this@MainActivity).setMessage(m)
                    .setPositiveButton("Sí") { _, _ -> r.confirm() }
                    .setNegativeButton("No") { _, _ -> r.cancel() }
                    .setOnCancelListener { r.cancel() }.show()
                return true
            }
        }
        web.loadUrl("file:///android_asset/index.html")
    }

    @Deprecated("Deprecated in Java")
    override fun onActivityResult(req: Int, res: Int, data: Intent?) {
        if (req == 1) {
            fileCb?.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(res, data))
            fileCb = null
        } else if (req == 2) {
            try {
                if (res != RESULT_OK) {
                    val detail = try {
                        Identity.getAuthorizationClient(this).getAuthorizationResultFromIntent(data).accessToken
                        "Google cerró el flujo de autorización sin entregar un token."
                    } catch (ex: ApiException) {
                        when (ex.statusCode) {
                            12501 -> "Google canceló la autorización (12501). Si no pulsaste Cancelar, revisa el cliente OAuth Android, el paquete com.solarfactura.app y el SHA-1 de la firma del APK instalado."
                            10 -> "Error 10 de Google: el paquete o SHA-1 del APK no coincide con el cliente OAuth Android registrado en Google Cloud."
                            else -> "Google no completó la autorización (${ex.statusCode}): ${ex.message ?: "sin detalle"}"
                        }
                    } catch (_: Exception) {
                        "Autorización interrumpida. Comprueba que seleccionaste una cuenta Google y aceptaste el permiso de SolarFactura. Si se repite, verifica el paquete y SHA-1 del APK en Google Cloud."
                    }
                    throw Exception(detail)
                }
                val tk = Identity.getAuthorizationClient(this).getAuthorizationResultFromIntent(data).accessToken
                    ?: throw Exception("Google no entregó un token de acceso. Vuelve a conectar la cuenta.")
                tokenOk?.invoke(tk)
            } catch (e: Exception) { tokenErr?.invoke(e.message ?: "Error de autorización") }
        } else if (req == 3) {
            val uri = data?.data
            val key = pickKey
            if (res == RESULT_OK && uri != null) thread {
                try {
                    val bounds = BitmapFactory.Options().apply { inJustDecodeBounds = true }
                    contentResolver.openInputStream(uri)?.use { BitmapFactory.decodeStream(it, null, bounds) }
                    var s = 1
                    while (bounds.outWidth / s > 1000 || bounds.outHeight / s > 1000) s *= 2
                    val opts = BitmapFactory.Options().apply { inSampleSize = s }
                    val bmp = contentResolver.openInputStream(uri)?.use { BitmapFactory.decodeStream(it, null, opts) }
                        ?: throw Exception("No se pudo leer la imagen")
                    val rot = contentResolver.openInputStream(uri)?.use {
                        try { ExifInterface(it).getAttributeInt(ExifInterface.TAG_ORIENTATION, 1) } catch (e: Exception) { 1 }
                    } ?: 1
                    val deg = when (rot) { 6 -> 90f; 3 -> 180f; 8 -> 270f; else -> 0f }
                    var b = bmp
                    if (deg != 0f) b = Bitmap.createBitmap(bmp, 0, 0, bmp.width, bmp.height, Matrix().apply { postRotate(deg) }, true)
                    val k = 400f / maxOf(b.width, b.height)
                    if (k < 1f) b = Bitmap.createScaledBitmap(b, maxOf(1, (b.width * k).toInt()), maxOf(1, (b.height * k).toInt()), true)
                    val bo = ByteArrayOutputStream()
                    b.compress(Bitmap.CompressFormat.PNG, 100, bo)
                    imgToJs(key, true, "data:image/png;base64," + Base64.encodeToString(bo.toByteArray(), Base64.NO_WRAP))
                } catch (e: Exception) { imgToJs(key, false, e.message ?: "Error al leer la imagen") }
            }
        } else if (req == 4) {
            val uri = data?.data
            if (res == RESULT_OK && uri != null) thread {
                try {
                    val os = contentResolver.openOutputStream(uri) ?: throw Exception("No se pudo abrir el archivo")
                    os.use { it.write(pendingBackup.toByteArray()) }
                    backupToJs(true, "")
                } catch (e: Exception) { backupToJs(false, e.message ?: "Error al guardar") }
            }
        } else if (req == 6) {
            val uri = data?.data
            if (res == RESULT_OK && uri != null) thread {
                try {
                    val mime = contentResolver.getType(uri) ?: ""
                    val recognizer = TextRecognition.getClient(TextRecognizerOptions.DEFAULT_OPTIONS)
                    val out = StringBuilder()
                    if (mime == "application/pdf" || uri.toString().lowercase().endsWith(".pdf")) {
                        val fd = contentResolver.openFileDescriptor(uri, "r") ?: throw Exception("No se pudo abrir el PDF")
                        fd.use { parcel ->
                            PdfRenderer(parcel).use { pdf ->
                                val pages = minOf(pdf.pageCount, 12)
                                for (i in 0 until pages) {
                                    pdf.openPage(i).use { page ->
                                        val scale = minOf(2.0, 1800.0 / maxOf(page.width, page.height))
                                        val bmp = Bitmap.createBitmap((page.width*scale).toInt().coerceAtLeast(1), (page.height*scale).toInt().coerceAtLeast(1), Bitmap.Config.ARGB_8888)
                                        page.render(bmp, null, null, PdfRenderer.Page.RENDER_MODE_FOR_DISPLAY)
                                        val result = Tasks.await(recognizer.process(InputImage.fromBitmap(bmp, 0)))
                                        out.append("\n--- PÁGINA ").append(i+1).append(" ---\n").append(result.text).append("\n")
                                        bmp.recycle()
                                    }
                                }
                                if (pdf.pageCount > pages) out.append("\n[Se procesaron las primeras 12 páginas del PDF]")
                            }
                        }
                    } else {
                        val bmp = contentResolver.openInputStream(uri)?.use { BitmapFactory.decodeStream(it) } ?: throw Exception("No se pudo leer la imagen")
                        val result = Tasks.await(recognizer.process(InputImage.fromBitmap(bmp, 0)))
                        out.append(result.text)
                        bmp.recycle()
                    }
                    recognizer.close()
                    val txt = out.toString().trim()
                    if (txt.isBlank()) throw Exception("No se detectó texto. La imagen puede estar borrosa o el PDF no contiene texto legible.")
                    invoiceTextToJs(true, txt)
                } catch (e: Exception) { invoiceTextToJs(false, e.message ?: "No se pudo leer el documento") }
            } else {
                web.post { web.evaluateJavascript("window.onInvoiceImport&&window.onInvoiceImport(false,'No se seleccionó ningún archivo')", null) }
            }
        } else if (req == 5) {
            val uri = data?.data
            if (res == RESULT_OK && uri != null) thread {
                try {
                    val txt = contentResolver.openInputStream(uri)?.bufferedReader()?.use { it.readText() }
                        ?: throw Exception("Android no pudo abrir el archivo seleccionado")
                    if (txt.isBlank()) throw Exception("El archivo seleccionado está vacío")
                    toJs("down", true, txt)
                } catch (e: Exception) { toJs("down", false, e.message ?: "Error al leer el archivo") }
            } else {
                web.post { web.evaluateJavascript("window.onImportPicker&&window.onImportPicker(false,'No se seleccionó ningún archivo')", null) }
            }
        } else if (req == 7) {
            val uri = data?.data
            if (res == RESULT_OK && uri != null) {
                try {
                    contentResolver.takePersistableUriPermission(uri, Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_GRANT_WRITE_URI_PERMISSION)
                    getSharedPreferences("solar_backup", Context.MODE_PRIVATE).edit().putString("tree", uri.toString()).apply()
                    web.post { web.evaluateJavascript("window.onBackupFolder&&window.onBackupFolder(true,'')", null) }
                } catch (e: Exception) {
                    web.post { web.evaluateJavascript("window.onBackupFolder&&window.onBackupFolder(false,${JSONObject.quote(e.message ?: "No se pudo usar la carpeta")})", null) }
                }
            }
        } else super.onActivityResult(req, res, data)
    }

    // ---------- Google Drive (carpeta privada de la app) ----------
    private fun withToken(ok: (String) -> Unit, err: (String) -> Unit) {
        tokenOk = ok; tokenErr = err
        val req = AuthorizationRequest.builder()
            .setRequestedScopes(listOf(Scope("https://www.googleapis.com/auth/drive.appdata"), Scope("https://www.googleapis.com/auth/userinfo.email"))).build()
        Identity.getAuthorizationClient(this).authorize(req)
            .addOnSuccessListener { r ->
                if (r.hasResolution()) {
                    startIntentSenderForResult(r.pendingIntent!!.intentSender, 2, null, 0, 0, 0)
                } else {
                    val tk = r.accessToken
                    if (tk != null) ok(tk) else err("Sin token")
                }
            }
            .addOnFailureListener { e ->
                val code = (e as? ApiException)?.statusCode
                err(when (code) {
                    10 -> "Error 10: la app no coincide con el cliente de Google Cloud. Compara el paquete y el SHA-1 de «Diagnóstico de Google» con los de tu ID de cliente Android."
                    7 -> "Sin conexión a internet"
                    else -> "Error de Google" + (if (code != null) " ($code)" else "") + ": " + (e.message ?: "")
                })
            }
    }

    private fun http(method: String, url: String, tk: String, body: ByteArray? = null, ct: String? = null, override: String? = null): String {
        val c = URL(url).openConnection() as HttpURLConnection
        c.connectTimeout = 20000
        c.readTimeout = 30000
        c.requestMethod = method
        c.setRequestProperty("Authorization", "Bearer $tk")
        if (override != null) c.setRequestProperty("X-HTTP-Method-Override", override)
        if (body != null) { c.doOutput = true; c.setRequestProperty("Content-Type", ct); c.outputStream.use { it.write(body) } }
        val code = c.responseCode
        val s = (if (code < 400) c.inputStream else c.errorStream).bufferedReader().readText()
        if (code >= 400) throw Exception("Drive HTTP $code: " + s.take(160))
        return s
    }

    private fun findId(tk: String): String? {
        val j = JSONObject(http("GET", "https://www.googleapis.com/drive/v3/files?spaces=appDataFolder&q=name%3D%27solarfactura.json%27&fields=files(id)", tk))
        val a = j.getJSONArray("files")
        return if (a.length() > 0) a.getJSONObject(0).getString("id") else null
    }

    private fun toJs(op: String, ok: Boolean, msg: String) = runOnUiThread {
        web.evaluateJavascript("window.onSync&&window.onSync(${JSONObject.quote(op)},$ok,${JSONObject.quote(msg)})", null)
    }

    private fun imgToJs(key: String, ok: Boolean, msg: String) = runOnUiThread {
        web.evaluateJavascript("window.onImage&&window.onImage(${JSONObject.quote(key)},$ok,${JSONObject.quote(msg)})", null)
    }

    private fun invoiceTextToJs(ok: Boolean, msg: String) = runOnUiThread {
        web.evaluateJavascript("window.onInvoiceImport&&window.onInvoiceImport($ok,${JSONObject.quote(msg)})", null)
    }

    private fun backupToJs(ok: Boolean, msg: String) = runOnUiThread {
        web.evaluateJavascript("window.onBackup&&window.onBackup($ok,${JSONObject.quote(msg)})", null)
    }

    private fun doSync(op: String, data: String) {
        withToken({ tk ->
            thread {
                try {
                    val prefs = getSharedPreferences("solar_drive", Context.MODE_PRIVATE)
                    var email = prefs.getString("account_email", null)
                    if (email.isNullOrBlank()) {
                        try {
                            email = JSONObject(http("GET", "https://www.googleapis.com/oauth2/v2/userinfo", tk)).optString("email").takeIf { it.isNotBlank() }
                            if (!email.isNullOrBlank()) prefs.edit().putString("account_email", email).apply()
                        } catch (_: Exception) { }
                    }
                    if (!email.isNullOrBlank()) runOnUiThread { web.evaluateJavascript("window.onGoogleAccount&&window.onGoogleAccount(${JSONObject.quote(email)})", null) }
                    val id = findId(tk)
                    if (op == "up") {
                        if (id == null) {
                            val b = "sfboundary"
                            val body = ("--$b\r\nContent-Type: application/json\r\n\r\n" +
                                "{\"name\":\"solarfactura.json\",\"parents\":[\"appDataFolder\"]}\r\n--$b\r\n" +
                                "Content-Type: application/json\r\n\r\n$data\r\n--$b--").toByteArray()
                            http("POST", "https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart", tk, body, "multipart/related; boundary=$b")
                        } else {
                            http("POST", "https://www.googleapis.com/upload/drive/v3/files/$id?uploadType=media", tk, data.toByteArray(), "application/json", "PATCH")
                        }
                        toJs("up", true, "")
                    } else {
                        if (id == null) toJs("down", false, "Aún no hay respaldo en Google Drive")
                        else toJs("down", true, http("GET", "https://www.googleapis.com/drive/v3/files/$id?alt=media", tk))
                    }
                } catch (e: Exception) { toJs(op, false, e.message ?: "Error") }
            }
        }, { toJs(op, false, it) })
    }

    // ---------- Respaldo automático diario ----------
    private val autoNameRe = Regex("^solarfactura-auto-\\d{8}\\.json$")

    private fun autoBackupNative(json: String) {
        fun report(ok: Boolean, msg: String, folder: Boolean, count: Int) = runOnUiThread {
            web.evaluateJavascript("window.onAutoBackup&&window.onAutoBackup($ok,${JSONObject.quote(msg)},$folder,$count)", null)
        }
        try {
            if (json.length < 200 || !json.contains("\"data\"")) throw Exception("No hay datos para respaldar")
            val name = "solarfactura-auto-" + java.text.SimpleDateFormat("yyyyMMdd", java.util.Locale.US).format(java.util.Date()) + ".json"
            val tree = getSharedPreferences("solar_backup", Context.MODE_PRIVATE).getString("tree", null)
            var warn = ""
            if (tree != null) {
                try {
                    val n = writeToTree(Uri.parse(tree), name, json)
                    report(true, "", true, n)
                    return
                } catch (e: Exception) {
                    warn = "La carpeta elegida no está disponible (" + (e.message ?: "error") + "). Se guardó en la memoria de la app; vuelve a elegir la carpeta."
                }
            }
            val dir = File(getExternalFilesDir(null) ?: filesDir, "respaldos").apply { mkdirs() }
            File(dir, name).writeText(json)
            val all = dir.listFiles { f -> autoNameRe.matches(f.name) }?.sortedByDescending { it.name } ?: emptyList()
            all.drop(7).forEach { it.delete() }
            report(true, warn, false, minOf(all.size, 7))
        } catch (e: Exception) {
            report(false, e.message ?: "Error al respaldar", false, 0)
        }
    }

    private fun writeToTree(tree: Uri, name: String, json: String): Int {
        val docId = DocumentsContract.getTreeDocumentId(tree)
        val parent = DocumentsContract.buildDocumentUriUsingTree(tree, docId)
        val kids = DocumentsContract.buildChildDocumentsUriUsingTree(tree, docId)
        val entries = ArrayList<Pair<String, String>>()
        contentResolver.query(kids, arrayOf(DocumentsContract.Document.COLUMN_DOCUMENT_ID, DocumentsContract.Document.COLUMN_DISPLAY_NAME), null, null, null)?.use { c ->
            while (c.moveToNext()) entries.add(Pair(c.getString(0), c.getString(1) ?: ""))
        }
        val existing = entries.firstOrNull { it.second == name }
        val target = if (existing != null) DocumentsContract.buildDocumentUriUsingTree(tree, existing.first)
        else DocumentsContract.createDocument(contentResolver, parent, "application/json", name) ?: throw Exception("No se pudo crear el archivo")
        contentResolver.openOutputStream(target, "wt")?.use { it.write(json.toByteArray()) } ?: throw Exception("No se pudo escribir en la carpeta")
        val names = entries.filter { autoNameRe.matches(it.second) }.toMutableList()
        if (existing == null) names.add(Pair("", name))
        val sorted = names.sortedByDescending { it.second }
        sorted.drop(7).forEach {
            if (it.first.isNotEmpty()) try { DocumentsContract.deleteDocument(contentResolver, DocumentsContract.buildDocumentUriUsingTree(tree, it.first)) } catch (_: Exception) { }
        }
        return minOf(sorted.size, 7)
    }

    // ---------- Exportación de facturas: PDF y JPG por página ----------
    // Número de WhatsApp: solo dígitos; un móvil cubano de 8 cifras recibe el prefijo 53.
    private fun waDigits(raw: String): String {
        var d = raw.filter { it.isDigit() }
        if (d.startsWith("00")) d = d.substring(2)
        if (d.length == 8) d = "53$d"
        return if (d.length in 9..15) d else ""
    }

    // Un PDF cuenta como «en blanco» si ninguna página tiene tinta visible. Nunca se comparte un PDF en blanco.
    private fun pdfIsBlank(file: File): Boolean {
        var blank = true
        try {
            ParcelFileDescriptor.open(file, ParcelFileDescriptor.MODE_READ_ONLY).use { fd ->
                PdfRenderer(fd).use { renderer ->
                    for (i in 0 until renderer.pageCount) {
                        renderer.openPage(i).use { page ->
                            val bmp = Bitmap.createBitmap((page.width / 2).coerceAtLeast(1), (page.height / 2).coerceAtLeast(1), Bitmap.Config.ARGB_8888)
                            bmp.eraseColor(android.graphics.Color.WHITE)
                            page.render(bmp, null, null, PdfRenderer.Page.RENDER_MODE_FOR_DISPLAY)
                            val px = IntArray(bmp.width * bmp.height)
                            bmp.getPixels(px, 0, bmp.width, 0, 0, bmp.width, bmp.height)
                            bmp.recycle()
                            var ink = 0
                            for (c in px) {
                                if (android.graphics.Color.red(c) < 235 || android.graphics.Color.green(c) < 235 || android.graphics.Color.blue(c) < 235) ink++
                            }
                            if (ink > 30) blank = false
                        }
                    }
                }
            }
        } catch (_: Exception) { return true }
        return blank
    }

    private fun grantUris(send: Intent, uris: List<Uri>) {
        send.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
        val clip = ClipData.newRawUri("factura", uris[0])
        for (i in 1 until uris.size) clip.addItem(ClipData.Item(uris[i]))
        send.clipData = clip
    }

    // Abre directamente el chat del cliente en WhatsApp (o WhatsApp Business) con el archivo adjunto.
    private fun openInWhatsApp(send: Intent, digits: String): Boolean {
        send.putExtra("jid", "$digits@s.whatsapp.net")
        for (pkg in listOf("com.whatsapp", "com.whatsapp.w4b")) {
            try {
                send.setPackage(pkg)
                startActivity(send)
                return true
            } catch (_: Exception) { }
        }
        send.setPackage(null)
        send.removeExtra("jid")
        return false
    }

    private fun deliverInvoice(pdf: File, dir: File, baseName: String, text: String, format: String, phone: String) {
        val digits = waDigits(phone)
        val isJpg = format.equals("jpg", ignoreCase = true)
        val send: Intent
        if (isJpg) {
            val jpgUris = ArrayList<Uri>()
            ParcelFileDescriptor.open(pdf, ParcelFileDescriptor.MODE_READ_ONLY).use { descriptor ->
                PdfRenderer(descriptor).use { renderer ->
                    for (index in 0 until renderer.pageCount) {
                        renderer.openPage(index).use { page ->
                            val factor = 2.5f
                            val bitmap = Bitmap.createBitmap(
                                (page.width * factor).toInt().coerceAtLeast(1),
                                (page.height * factor).toInt().coerceAtLeast(1),
                                Bitmap.Config.ARGB_8888
                            )
                            bitmap.eraseColor(android.graphics.Color.WHITE)
                            page.render(bitmap, null, null, PdfRenderer.Page.RENDER_MODE_FOR_PRINT)
                            val jpgFile = File(dir, "$baseName-pagina-${(index + 1).toString().padStart(2, '0')}.jpg")
                            FileOutputStream(jpgFile).use { bitmap.compress(Bitmap.CompressFormat.JPEG, 94, it) }
                            bitmap.recycle()
                            jpgUris.add(FileProvider.getUriForFile(this@MainActivity, "$packageName.fileprovider", jpgFile))
                        }
                    }
                }
            }
            if (jpgUris.isEmpty()) throw Exception("No se generaron imágenes de las páginas")
            send = Intent(Intent.ACTION_SEND_MULTIPLE).setType("image/jpeg")
                .putParcelableArrayListExtra(Intent.EXTRA_STREAM, jpgUris)
                .putExtra(Intent.EXTRA_TEXT, text)
            grantUris(send, jpgUris)
        } else {
            val uri = FileProvider.getUriForFile(this, "$packageName.fileprovider", pdf)
            send = Intent(Intent.ACTION_SEND).setType("application/pdf")
                .putExtra(Intent.EXTRA_STREAM, uri).putExtra(Intent.EXTRA_TEXT, text)
            grantUris(send, listOf(uri))
        }
        if (digits.isNotEmpty()) {
            if (openInWhatsApp(send, digits)) return
            Toast.makeText(this, "WhatsApp no está instalado en este teléfono; elige otra aplicación.", Toast.LENGTH_LONG).show()
        }
        startActivity(Intent.createChooser(send, if (isJpg) "Guardar o compartir JPG de la factura" else "Guardar o compartir PDF de la factura"))
    }

    private fun shareInvoiceNative(name: String, text: String, html: String, format: String, phone: String = "") {
        try {
            if (html.isBlank() || !html.contains("class=\"inv\"") ||
                !html.contains("FACTURA", ignoreCase = true) ||
                Regex(">\\s*PRESUPUESTO\\s*<", RegexOption.IGNORE_CASE).containsMatchIn(html)) {
                throw Exception("Solo se permite exportar el contenido de una factura")
            }
            val dir = File(cacheDir, "shared-pdfs").apply { mkdirs() }
            val baseName = name.substringBeforeLast('.').replace(Regex("[^A-Za-z0-9_-]"), "_").ifBlank { "Factura" }
            dir.listFiles()?.filter { it.name.startsWith(baseName) }?.forEach { it.delete() }
            val outFile = File(dir, "$baseName.pdf")

            val density = resources.displayMetrics.density
            val renderWidth = (816 * density).toInt().coerceAtLeast(1)
            val startHeight = (1056 * density).toInt().coerceAtLeast(1)
            val pdfWeb = WebView(this)
            var closed = false
            fun close() {
                if (closed) return
                closed = true
                try { (pdfWeb.parent as? android.view.ViewGroup)?.removeView(pdfWeb); pdfWeb.destroy() } catch (_: Exception) { }
            }
            fun fail(msg: String) {
                Toast.makeText(this, "No se pudo generar la exportación: $msg", Toast.LENGTH_LONG).show()
                close()
            }
            fun deliver() {
                try { deliverInvoice(outFile, dir, baseName, text, format, phone) } catch (e: Exception) { fail(e.message ?: "error"); return }
                close()
            }

            // Plan B: dibujar el WebView en un PdfDocument. El WebView queda VISIBLE (fuera de pantalla) y con la altura
            // exacta del contenido; un WebView INVISIBLE o de 1 px de alto dibuja siempre en blanco.
            fun canvasFallback() {
                pdfWeb.evaluateJavascript("Math.max(document.body.scrollHeight,document.documentElement.scrollHeight)") { rawHeight ->
                    try {
                        val contentHeightCss = rawHeight?.trim()?.trim('"')?.toIntOrNull()?.coerceAtLeast(1)
                            ?: throw Exception("No se pudo calcular la altura de la factura")
                        val contentHeight = (contentHeightCss * density).toInt().coerceAtLeast(1)
                        pdfWeb.layoutParams = android.widget.FrameLayout.LayoutParams(renderWidth, contentHeight)
                        pdfWeb.requestLayout()
                        pdfWeb.postDelayed({
                            try {
                                val pageWidth = 612
                                val pageHeight = 792
                                val scale = pageWidth.toFloat() / renderWidth.toFloat()
                                val pageContentHeight = (pageHeight / scale).toInt().coerceAtLeast(1)
                                val pageCount = ((contentHeight + pageContentHeight - 1) / pageContentHeight).coerceAtLeast(1)
                                val pdf = android.graphics.pdf.PdfDocument()
                                try {
                                    for (index in 0 until pageCount) {
                                        val info = android.graphics.pdf.PdfDocument.PageInfo.Builder(pageWidth, pageHeight, index + 1).create()
                                        val page = pdf.startPage(info)
                                        page.canvas.save()
                                        page.canvas.drawColor(android.graphics.Color.WHITE)
                                        page.canvas.scale(scale, scale)
                                        page.canvas.translate(0f, -(index * pageContentHeight).toFloat())
                                        pdfWeb.draw(page.canvas)
                                        page.canvas.restore()
                                        pdf.finishPage(page)
                                    }
                                    FileOutputStream(outFile).use { pdf.writeTo(it) }
                                } finally { pdf.close() }
                                if (pdfIsBlank(outFile)) {
                                    throw Exception("el PDF salió en blanco en este teléfono; actualiza «Android System WebView» en Play Store y reintenta")
                                }
                                deliver()
                            } catch (e: Exception) { fail(e.message ?: "error") }
                        }, 600)
                    } catch (e: Exception) { fail(e.message ?: "error") }
                }
            }

            pdfWeb.translationX = -(renderWidth * 2).toFloat()
            addContentView(pdfWeb, android.widget.FrameLayout.LayoutParams(renderWidth, startHeight))
            pdfWeb.settings.javaScriptEnabled = true
            pdfWeb.settings.domStorageEnabled = true
            pdfWeb.settings.allowFileAccess = true
            pdfWeb.settings.loadsImagesAutomatically = true
            pdfWeb.setBackgroundColor(android.graphics.Color.WHITE)
            pdfWeb.webViewClient = object : WebViewClient() {
                private var started = false
                override fun onPageFinished(view: WebView, url: String) {
                    if (started) return
                    started = true
                    view.postDelayed({
                        // Plan A: el motor de impresión de Android (PDF vectorial con texto seleccionable y paginación real).
                        try {
                            val attrs = PrintAttributes.Builder()
                                .setMediaSize(PrintAttributes.MediaSize.NA_LETTER)
                                .setResolution(PrintAttributes.Resolution("pdf", "pdf", 300, 300))
                                .setMinMargins(PrintAttributes.Margins.NO_MARGINS)
                                .build()
                            android.print.PdfPrinter.write(view.createPrintDocumentAdapter(baseName), attrs, outFile) { err ->
                                if (err == null && outFile.length() > 0 && !pdfIsBlank(outFile)) deliver() else canvasFallback()
                            }
                        } catch (e: Exception) { canvasFallback() }
                    }, 700)
                }
            }
            pdfWeb.postDelayed({ if (!closed) fail("tiempo de espera agotado") }, 30000)
            pdfWeb.loadDataWithBaseURL("file:///android_asset/", html, "text/html", "UTF-8", null)
        } catch (e: Exception) {
            Toast.makeText(this, "No se pudo generar la factura: ${e.message ?: "error"}", Toast.LENGTH_LONG).show()
        }
    }

    // ---------- Tasas de cambio: varias fuentes ----------
    private val rateCodes = listOf("USD", "EUR", "MLC", "CAD", "MXN", "ZELLE", "CLA")

    private fun httpText(url: String): String {
        val conn = (URL(url).openConnection() as HttpURLConnection).apply {
            requestMethod = "GET"
            connectTimeout = 12000
            readTimeout = 15000
            setRequestProperty("User-Agent", "Mozilla/5.0 (Linux; Android) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36 SolarFactura/3.3")
            setRequestProperty("Accept", "application/json,text/html,application/xhtml+xml")
            instanceFollowRedirects = true
        }
        try {
            if (conn.responseCode >= 400) throw Exception("HTTP " + conn.responseCode)
            return conn.inputStream.bufferedReader(Charsets.UTF_8).use { it.readText() }
        } finally { conn.disconnect() }
    }

    private fun ratesFromText(text: String): JSONObject {
        val rates = JSONObject()
        val t = text.trim()
        if (t.startsWith("{")) {
            try {
                val root = JSONObject(t)
                val box = root.optJSONObject("rates") ?: root.optJSONObject("tasas") ?: root.optJSONObject("data") ?: root
                for (code in rateCodes) {
                    val v = box.optDouble(code, Double.NaN)
                    if (!v.isNaN() && v > 1.0) rates.put(code, v)
                }
            } catch (_: Exception) { }
        }
        if (rates.has("USD")) return rates
        val plain = text.replace(Regex("(?is)<script[^>]*>.*?</script>|<style[^>]*>.*?</style>"), " ")
            .replace(Regex("(?i)<br\\s*/?>|</(p|div|li|tr|h[1-6])>"), " ")
            .replace(Regex("<[^>]+>"), " ")
            .replace("&nbsp;", " ").replace("&#160;", " ").replace("&amp;", "&")
            .replace(Regex("\\s+"), " ")
        for (code in rateCodes) {
            val pattern = Regex("(?is)1\\s*${Regex.escape(code)}\\b.{0,260}?([0-9]{1,4}(?:[.,][0-9]{1,4})?)\\s*CUP")
            val candidates = pattern.findAll(plain).mapNotNull { match ->
                val token = match.groupValues.getOrNull(1) ?: return@mapNotNull null
                val raw = when {
                    token.contains(',') && token.contains('.') -> token.replace(",", "")
                    token.contains(',') -> token.replace(',', '.')
                    else -> token
                }
                raw.toDoubleOrNull()
            }.filter { it > 1.0 }.toList()
            val value = candidates.firstOrNull()
            if (value != null) rates.put(code, value)
        }
        return rates
    }

    inner class Bridge {
        @JavascriptInterface
        fun fetchElToqueRates() = fetchRates("")

        @JavascriptInterface
        fun fetchRates(customUrl: String) {
            thread {
                val tries = ArrayList<Pair<String, String>>()
                tries.add(Pair("El Toque", "https://eltoque.com/tasas-de-cambio-cuba/"))
                tries.add(Pair("portada de El Toque", "https://eltoque.com/"))
                if (customUrl.startsWith("https://")) tries.add(Pair("fuente de respaldo", customUrl))
                val errors = ArrayList<String>()
                var out: JSONObject? = null
                for ((label, url) in tries) {
                    try {
                        val rates = ratesFromText(httpText(url))
                        if (!rates.has("USD")) throw Exception("no se reconoció la tasa USD/CUP")
                        rates.put("CUP", 1)
                        val iso = java.text.SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss'Z'", java.util.Locale.US).apply { timeZone = java.util.TimeZone.getTimeZone("UTC") }.format(java.util.Date())
                        out = JSONObject().put("ok", true).put("rates", rates).put("fetchedAt", iso).put("via", if (label == "El Toque") "" else label)
                        break
                    } catch (e: Exception) { errors.add(label + ": " + (e.message ?: "sin respuesta")) }
                }
                val result = (out ?: JSONObject().put("ok", false).put("error", errors.joinToString(" · "))).toString()
                runOnUiThread { web.evaluateJavascript("window.onElToqueRates && window.onElToqueRates(${JSONObject.quote(result)})", null) }
            }
        }

        @JavascriptInterface
        fun autoBackup(json: String) { thread { autoBackupNative(json) } }

        @JavascriptInterface
        fun pickBackupFolder() = runOnUiThread {
            val i = Intent(Intent.ACTION_OPEN_DOCUMENT_TREE).addFlags(
                Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_GRANT_WRITE_URI_PERMISSION or
                Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION or Intent.FLAG_GRANT_PREFIX_URI_PERMISSION)
            try { startActivityForResult(i, 7) } catch (e: Exception) {
                web.evaluateJavascript("window.onBackupFolder&&window.onBackupFolder(false,${JSONObject.quote(e.message ?: "No se pudo abrir el selector de carpetas")})", null)
            }
        }

        @JavascriptInterface
        fun shareInvoice(name: String, text: String, html: String, format: String) = runOnUiThread {
            shareInvoiceNative(name, text, html, format, "")
        }

        // Con teléfono del cliente válido, abre directamente su chat de WhatsApp con el archivo adjunto.
        @JavascriptInterface
        fun shareInvoiceTo(name: String, text: String, html: String, format: String, phone: String) = runOnUiThread {
            shareInvoiceNative(name, text, html, format, phone)
        }

        // Compatibilidad con versiones antiguas de la interfaz; se trata como exportación PDF.
        @JavascriptInterface
        fun sharePdf(name: String, text: String, html: String) = runOnUiThread {
            shareInvoiceNative(name, text, html, "pdf", "")
        }

        @JavascriptInterface
        fun pickImage(key: String) = runOnUiThread {
            pickKey = key
            val i = Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType("image/*")
            startActivityForResult(Intent.createChooser(i, "Elegir imagen"), 3)
        }
        @JavascriptInterface
        fun exportBackup(json: String) = runOnUiThread {
            pendingBackup = json
            val name = "solarfactura-respaldo-" + java.text.SimpleDateFormat("yyyyMMdd-HHmm", java.util.Locale.US).format(java.util.Date()) + ".json"
            val i = Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                .setType("application/json").putExtra(Intent.EXTRA_TITLE, name)
            startActivityForResult(i, 4)
        }
        @JavascriptInterface
        fun importInvoice() = runOnUiThread {
            try {
                val i = Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                    .setType("*/*").putExtra(Intent.EXTRA_MIME_TYPES, arrayOf("application/pdf", "image/jpeg", "image/png", "image/webp"))
                    .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
                startActivityForResult(i, 6)
            } catch (e: Exception) {
                web.evaluateJavascript("window.onInvoiceImport&&window.onInvoiceImport(false,${JSONObject.quote(e.message ?: "No se pudo abrir el selector")})", null)
            }
        }
        @JavascriptInterface
        fun importBackup() = runOnUiThread {
            try {
                val i = Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                    .setType("application/json")
                    .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
                startActivityForResult(i, 5)
            } catch (e: Exception) {
                web.evaluateJavascript("window.onImportPicker&&window.onImportPicker(false,${JSONObject.quote(e.message ?: "No se pudo abrir el selector")})", null)
            }
        }
        @JavascriptInterface
        fun info(): String = try {
            val pm = packageManager
            val sig: android.content.pm.Signature? = if (android.os.Build.VERSION.SDK_INT >= 28) {
                pm.getPackageInfo(packageName, android.content.pm.PackageManager.GET_SIGNING_CERTIFICATES)
                    .signingInfo
                    ?.apkContentsSigners
                    ?.firstOrNull()
            } else {
                pm.getPackageInfo(packageName, android.content.pm.PackageManager.GET_SIGNATURES)
                    .signatures
                    ?.firstOrNull()
            }
            if (sig == null) "No disponible" else {
                val h = java.security.MessageDigest.getInstance("SHA-1").digest(sig.toByteArray())
                packageName + "\nSHA-1: " + h.joinToString(":") { "%02X".format(it) }
            }
        } catch (e: Exception) { "No disponible" }
        @JavascriptInterface
        fun sync(op: String, data: String) = runOnUiThread { doSync(op, data) }
        @JavascriptInterface
        fun print() = runOnUiThread {
            val pm = getSystemService(Context.PRINT_SERVICE) as PrintManager
            val at = PrintAttributes.Builder().setMediaSize(PrintAttributes.MediaSize.NA_LETTER).setMinMargins(PrintAttributes.Margins.NO_MARGINS).build()
            pm.print("Documento", web.createPrintDocumentAdapter("Documento"), at)
        }
        @JavascriptInterface
        fun share(text: String) = runOnUiThread {
            val i = Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, text)
            startActivity(Intent.createChooser(i, "Compartir"))
        }
    }

    @Deprecated("Deprecated in Java")
    override fun onBackPressed() {
        // Primero permite que la interfaz cierre selectores/editores abiertos.
        web.evaluateJavascript("window.handleAndroidBack ? window.handleAndroidBack() : false") { result ->
            if (result == "true") return@evaluateJavascript
            if (web.canGoBack()) web.goBack() else super.onBackPressed()
        }
    }
}
