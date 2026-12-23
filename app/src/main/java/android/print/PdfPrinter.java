package android.print;

import android.os.Bundle;
import android.os.CancellationSignal;
import android.os.ParcelFileDescriptor;
import java.io.File;

/**
 * Escribe un PrintDocumentAdapter (por ejemplo el de un WebView) en un archivo PDF.
 * Vive en el paquete android.print porque los constructores de LayoutResultCallback y
 * WriteResultCallback solo son visibles dentro de ese paquete. Usar desde el hilo principal.
 * done.onDone(null) indica éxito; cualquier texto es el error.
 */
public final class PdfPrinter {
    public interface Done { void onDone(String error); }

    private PdfPrinter() {}

    private static void closeQuietly(ParcelFileDescriptor pfd) {
        try { pfd.close(); } catch (Exception ignored) { }
    }

    private static void finishQuietly(PrintDocumentAdapter adapter) {
        try { adapter.onFinish(); } catch (Exception ignored) { }
    }

    private static String msg(CharSequence error, String fallback) {
        return error == null ? fallback : error.toString();
    }

    public static void write(final PrintDocumentAdapter adapter, final PrintAttributes attrs, final File out, final Done done) {
        final boolean[] finished = {false};
        final Done once = new Done() {
            @Override public void onDone(String error) {
                if (!finished[0]) {
                    finished[0] = true;
                    done.onDone(error);
                }
            }
        };
        try {
            adapter.onStart();
            adapter.onLayout(new PrintAttributes.Builder().build(), attrs, new CancellationSignal(),
                new PrintDocumentAdapter.LayoutResultCallback() {
                    @Override public void onLayoutFinished(PrintDocumentInfo info, boolean changed) {
                        try {
                            final ParcelFileDescriptor pfd = ParcelFileDescriptor.open(out,
                                ParcelFileDescriptor.MODE_READ_WRITE | ParcelFileDescriptor.MODE_CREATE | ParcelFileDescriptor.MODE_TRUNCATE);
                            adapter.onWrite(new PageRange[]{PageRange.ALL_PAGES}, pfd, new CancellationSignal(),
                                new PrintDocumentAdapter.WriteResultCallback() {
                                    @Override public void onWriteFinished(PageRange[] pages) {
                                        closeQuietly(pfd);
                                        finishQuietly(adapter);
                                        once.onDone(null);
                                    }
                                    @Override public void onWriteFailed(CharSequence error) {
                                        closeQuietly(pfd);
                                        finishQuietly(adapter);
                                        once.onDone(msg(error, "Falló la escritura del PDF"));
                                    }
                                    @Override public void onWriteCancelled() {
                                        closeQuietly(pfd);
                                        once.onDone("Escritura del PDF cancelada");
                                    }
                                });
                        } catch (Exception e) {
                            once.onDone(msg(e.getMessage(), "Error al escribir el PDF"));
                        }
                    }
                    @Override public void onLayoutFailed(CharSequence error) {
                        once.onDone(msg(error, "Falló el diseño del PDF"));
                    }
                    @Override public void onLayoutCancelled() {
                        once.onDone("Diseño del PDF cancelado");
                    }
                }, new Bundle());
        } catch (Exception e) {
            once.onDone(msg(e.getMessage(), "Error al preparar el PDF"));
        }
    }
}
