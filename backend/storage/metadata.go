package storage

import (
	"bytes"
	"encoding/binary"
	"errors"
	"hash/crc32"
)

var ErrDamaged = errors.New("the image file is damaged")

// stripMetadata removes what a camera or editor wrote into the file, such as the
// GPS position. Only the orientation is kept, so photos still show the right way
// up. The picture itself is copied byte for byte. GIFs have no EXIF.
func stripMetadata(data []byte, ext string) ([]byte, error) {
	switch ext {
	case ".jpg":
		return stripJPEG(data)
	case ".png":
		return stripPNG(data)
	case ".webp":
		return stripWebP(data)
	}
	return data, nil
}

// A JPEG is a list of segments: 0xFF, a type, a two-byte length, then the content.
func stripJPEG(data []byte) ([]byte, error) {
	out := bytes.Clone(data[:2])
	for pos := 2; pos+2 <= len(data); {
		if data[pos] != 0xFF {
			return nil, ErrDamaged
		}
		kind := data[pos+1]
		if kind == 0xFF { // padding
			pos++
			continue
		}
		if kind == 0xD9 { // the end; phones can add a second image, with its own GPS, after it
			return append(out, 0xFF, 0xD9), nil
		}
		if pos+4 > len(data) {
			return nil, ErrDamaged
		}
		end := pos + 2 + int(binary.BigEndian.Uint16(data[pos+2:]))
		if end < pos+4 || end > len(data) {
			return nil, ErrDamaged
		}
		content := data[pos+4 : end]
		if kind == 0xDA { // pixels follow, up to the next real marker
			for end < len(data) && !isMarker(data[end:]) {
				end++
			}
		}
		exif, isExif := bytes.CutPrefix(content, []byte("Exif\x00\x00"))
		isICC := kind == 0xE2 && bytes.HasPrefix(content, []byte("ICC_PROFILE"))
		switch {
		case kind == 0xE1 && isExif:
			if exif = orientationOnly(exif); exif != nil {
				out = append(out, 0xFF, 0xE1, 0, byte(8+len(exif)))
				out = append(append(out, "Exif\x00\x00"...), exif...)
			}
		case kind == 0xE0, kind == 0xEE, isICC, kind < 0xE0: // image data and colour information
			out = append(out, data[pos:end]...)
		}
		pos = end
	}
	return out, nil
}

// isMarker is false for the 0xFF bytes that belong to the pixels.
func isMarker(b []byte) bool {
	return len(b) > 1 && b[0] == 0xFF && b[1] != 0 && (b[1] < 0xD0 || b[1] > 0xD7)
}

// A PNG is a signature and a list of chunks: length, type, content, checksum.
func stripPNG(data []byte) ([]byte, error) {
	out := bytes.Clone(data[:8])
	for pos := 8; pos+12 <= len(data); {
		end := pos + 12 + int(binary.BigEndian.Uint32(data[pos:]))
		if end > len(data) {
			return nil, ErrDamaged
		}
		switch string(data[pos+4 : pos+8]) {
		case "tEXt", "zTXt", "iTXt":
		case "eXIf":
			if exif := orientationOnly(data[pos+8 : end-4]); exif != nil {
				chunk := append([]byte("eXIf"), exif...)
				out = binary.BigEndian.AppendUint32(out, uint32(len(exif)))
				out = append(out, chunk...)
				out = binary.BigEndian.AppendUint32(out, crc32.ChecksumIEEE(chunk))
			}
		case "IEND":
			return append(out, data[pos:end]...), nil
		default:
			out = append(out, data[pos:end]...)
		}
		pos = end
	}
	return nil, ErrDamaged
}

// A WebP is a 12-byte header and a list of chunks: type, length, content, padded
// to an even length.
func stripWebP(data []byte) ([]byte, error) {
	out := bytes.Clone(data[:12])
	var hasExif byte
	for pos := 12; pos+8 <= len(data); {
		size := int(binary.LittleEndian.Uint32(data[pos+4:]))
		end := pos + 8 + size
		if end > len(data) {
			return nil, ErrDamaged
		}
		next := min(end+size%2, len(data))
		switch string(data[pos : pos+4]) {
		case "XMP ":
		case "EXIF":
			exif := orientationOnly(bytes.TrimPrefix(data[pos+8:end], []byte("Exif\x00\x00")))
			if exif != nil {
				hasExif = 0x08
				out = binary.LittleEndian.AppendUint32(append(out, "EXIF"...), uint32(len(exif)))
				out = append(out, exif...)
			}
		case "VP8 ", "VP8L", "VP8X", "ALPH", "ANIM", "ANMF", "ICCP":
			out = append(out, data[pos:next]...)
		}
		pos = next
	}
	if len(out) > 20 && string(out[12:16]) == "VP8X" { // its flags say which chunks exist
		out[20] = out[20]&^0x0C | hasExif
	}
	binary.LittleEndian.PutUint32(out[4:], uint32(len(out)-8))
	return out, nil
}

// orientationOnly returns a new EXIF block with just the orientation, or nil when
// the photo needs no turning.
func orientationOnly(exif []byte) []byte {
	if len(exif) < 8 {
		return nil
	}
	var order binary.ByteOrder = binary.BigEndian
	if exif[0] == 'I' {
		order = binary.LittleEndian
	}
	start := int(order.Uint32(exif[4:]))
	if start+2 > len(exif) {
		return nil
	}
	entries := exif[start+2:]
	for range order.Uint16(exif[start:]) {
		if len(entries) < 12 {
			return nil
		}
		if order.Uint16(entries) == 0x0112 {
			value := order.Uint16(entries[8:])
			if value < 2 || value > 8 {
				return nil
			}
			// header, one entry: tag 0x0112, type short, count 1, value; no more entries
			return []byte{'M', 'M', 0, 42, 0, 0, 0, 8, 0, 1,
				0x01, 0x12, 0, 3, 0, 0, 0, 1, 0, byte(value), 0, 0, 0, 0, 0, 0}
		}
		entries = entries[12:]
	}
	return nil
}
