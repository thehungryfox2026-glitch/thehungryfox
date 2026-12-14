package uk.co.thehungryfox.kitchen;

import java.io.InputStream;
import java.nio.ByteBuffer;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Arrays;
import java.util.List;

final class ReceiptTest {
    private static final Path ASSET = Paths.get("kitchen-android/assets/receipt.bin");

    private static List<byte[]> render(long number) throws Exception {
        try (InputStream asset = Files.newInputStream(ASSET)) {
            return Receipt.testOrder(asset, number);
        }
    }

    public static void main(String[] args) throws Exception {
        if (!Receipt.reference(214).equals("TEST-00214")) throw new AssertionError("Reference");
        List<byte[]> receipt = render(214);
        List<byte[]> other = render(215);
        ByteBuffer asset = ByteBuffer.wrap(Files.readAllBytes(ASSET));
        int width = asset.getShort();
        int rows = asset.getShort();
        int refX = asset.getShort();
        int refY = asset.getShort();
        int glyphWidth = asset.getShort();
        int glyphHeight = asset.getShort();
        if (!Arrays.equals(receipt.get(0), new byte[]{0x1b, 0x40, 0x1b, 0x33, 24})
                || !Arrays.equals(receipt.get(receipt.size()-1), new byte[]{0x1b, 0x32, '\n', '\n'})) {
            throw new AssertionError("Initialisation, spacing or paper feed missing");
        }
        int totalBands = (rows + 23) / 24;
        if (receipt.size() != totalBands + 2) throw new AssertionError("Missing image rows");
        boolean referenceChanged = false;
        for (int band = 0; band < totalBands; band++) {
            byte[] packet = receipt.get(band + 1);
            if (packet.length != 1158 || packet[0] != 0x1b || packet[1] != 0x2a
                    || packet[2] != 33 || (packet[3] & 255) != 128 || packet[4] != 1
                    || packet[packet.length - 1] != '\n') throw new AssertionError("Bad image band");
            referenceChanged |= !Arrays.equals(packet, other.get(band + 1));
            for (int x = 0; x < width; x++) {
                for (int bit = 0; bit < 24; bit++) {
                    int y = band * 24 + bit;
                    if (x >= refX && x < refX + 5 * glyphWidth && y >= refY && y < refY + glyphHeight) continue;
                    boolean expected = y < rows && (asset.get(12 + y * width / 8 + x / 8)
                        & (0x80 >>> (x % 8))) != 0;
                    boolean actual = (packet[5 + x * 3 + bit / 8] & (0x80 >>> (bit % 8))) != 0;
                    if (expected != actual) throw new AssertionError("Changed receipt pixels at " + x + "," + y);
                }
            }
        }
        if (!referenceChanged) throw new AssertionError("Reference did not change");
        System.out.println("All receipt pixels, 24-dot band headers, paper feed and order reference passed.");
    }
}
