package uk.co.thehungryfox.kitchen;

import java.io.DataInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

final class Receipt {
    static final int WIDTH = 384;
    private static final int BAND_HEIGHT = 24;

    static String reference(long order) {
        return "TEST-" + digits(order);
    }

    static List<byte[]> testOrder(InputStream asset, long order) throws IOException {
        DataInputStream input = new DataInputStream(asset);
        int width = input.readUnsignedShort();
        int height = input.readUnsignedShort();
        int left = input.readUnsignedShort();
        int top = input.readUnsignedShort();
        int digitWidth = input.readUnsignedShort();
        int digitHeight = input.readUnsignedShort();
        String serial = digits(order);
        if (width != WIDTH || height < 1 || height > 3000 || digitWidth < 1 || digitHeight < 1
                || left + digitWidth * serial.length() > width || top + digitHeight > height) {
            throw new IOException("The test receipt layout is invalid.");
        }
        int stride = width / 8;
        byte[] pixels = new byte[stride * height];
        input.readFully(pixels);
        int glyphSize = digitWidth * digitHeight;
        byte[] glyphs = new byte[10 * glyphSize];
        input.readFully(glyphs);
        for (int index = 0; index < serial.length(); index++) {
            int offset = (serial.charAt(index) - '0') * glyphSize;
            for (int y = 0; y < digitHeight; y++) {
                for (int x = 0; x < digitWidth; x++) {
                    if (glyphs[offset + y * digitWidth + x] == 0) continue;
                    int column = left + index * digitWidth + x;
                    pixels[(top + y) * stride + column / 8] |= (byte) (0x80 >>> (column % 8));
                }
            }
        }

        return bands(pixels, height);
    }

    static List<byte[]> bands(byte[] pixels, int height) {
        int width = WIDTH;
        int stride = width / 8;
        List<byte[]> packets = new ArrayList<>();
        // Older ESC/POS printers can print a 24-dot column image one line at a time.
        packets.add(new byte[]{0x1b, 0x40, 0x1b, 0x33, BAND_HEIGHT});
        for (int row = 0; row < height; row += BAND_HEIGHT) {
            byte[] packet = new byte[5 + width * 3 + 1];
            packet[0] = 0x1b;
            packet[1] = 0x2a;
            packet[2] = 33;
            packet[3] = (byte) width;
            packet[4] = (byte) (width >>> 8);
            for (int column = 0; column < width; column++) {
                for (int bit = 0; bit < BAND_HEIGHT && row + bit < height; bit++) {
                    if ((pixels[(row + bit) * stride + column / 8] & (0x80 >>> (column % 8))) != 0) {
                        packet[5 + column * 3 + bit / 8] |= (byte) (0x80 >>> (bit % 8));
                    }
                }
            }
            packet[packet.length - 1] = '\n';
            packets.add(packet);
        }
        packets.add(new byte[]{0x1b, 0x32, '\n', '\n'});
        return packets;
    }

    private static String digits(long order) {
        return String.format(Locale.ROOT, "%05d", order);
    }
}
