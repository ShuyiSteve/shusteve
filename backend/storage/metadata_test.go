package storage

import (
	"bytes"
	"encoding/binary"
	"hash/crc32"
	"image"
	"image/jpeg"
	"image/png"
	"testing"
)

// Little-endian EXIF with orientation 6 and some text standing in for the GPS data.
var testExif = append([]byte{'I', 'I', 42, 0, 8, 0, 0, 0, 1, 0,
	0x12, 0x01, 3, 0, 1, 0, 0, 0, 6, 0, 0, 0, 0, 0, 0, 0}, "GPS-SECRET"...)

func segment(kind byte, content string) []byte {
	return append([]byte{0xFF, kind, 0, byte(len(content) + 2)}, content...)
}

func pngChunk(kind string, content []byte) []byte {
	out := binary.BigEndian.AppendUint32(nil, uint32(len(content)))
	body := append([]byte(kind), content...)
	return binary.BigEndian.AppendUint32(append(out, body...), crc32.ChecksumIEEE(body))
}

func webpChunk(kind string, content []byte) []byte {
	return append(binary.LittleEndian.AppendUint32([]byte(kind), uint32(len(content))), content...)
}

func TestStripMetadata(t *testing.T) {
	img := image.NewRGBA(image.Rect(0, 0, 40, 20))
	for i := range img.Pix {
		img.Pix[i] = byte(i * 7)
	}
	var jpg, pngFile bytes.Buffer
	jpeg.Encode(&jpg, img, nil)
	png.Encode(&pngFile, img)
	j, p := jpg.Bytes(), pngFile.Bytes()

	kept := orientationOnly(testExif)
	icc := segment(0xE2, "ICC_PROFILE\x00colours")
	pixels := webpChunk("VP8L", []byte("pixels"))
	webp := func(flags byte, chunks ...[]byte) []byte {
		body := bytes.Join(append([][]byte{[]byte("WEBP"), webpChunk("VP8X", []byte{flags, 0, 0, 0, 9, 0, 0, 9, 0, 0})}, chunks...), nil)
		return webpChunk("RIFF", body)
	}

	for name, tt := range map[string]struct {
		ext      string
		in, want []byte
	}{
		"jpeg": {".jpg",
			bytes.Join([][]byte{j[:2], segment(0xE1, "Exif\x00\x00"+string(testExif)), segment(0xE1, "http://ns.adobe.com/xap/1.0/\x00GPS-SECRET"),
				icc, segment(0xED, "GPS-SECRET"), j[2:], []byte("second image GPS-SECRET")}, nil),
			bytes.Join([][]byte{j[:2], segment(0xE1, "Exif\x00\x00"+string(kept)), icc, j[2:]}, nil)},
		"png": {".png",
			bytes.Join([][]byte{p[:33], pngChunk("eXIf", testExif), pngChunk("iTXt", []byte("GPS-SECRET")), p[33:], []byte("GPS-SECRET")}, nil),
			bytes.Join([][]byte{p[:33], pngChunk("eXIf", kept), p[33:]}, nil)},
		"webp": {".webp",
			webp(0x2C, pixels, webpChunk("EXIF", testExif), webpChunk("XMP ", []byte("GPS-SECRET"))),
			webp(0x28, pixels, webpChunk("EXIF", kept))},
		"clean jpeg": {".jpg", j, j},
		"clean png":  {".png", p, p},
	} {
		got, err := stripMetadata(tt.in, tt.ext)
		if err != nil || !bytes.Equal(got, tt.want) {
			t.Errorf("%s: err %v, got %d bytes, want %d", name, err, len(got), len(tt.want))
		}
		// A cut-off or odd file must give an error or a result, never a crash.
		for n := 12; n < len(tt.in); n++ {
			stripMetadata(tt.in[:n], tt.ext)
		}
	}
}
