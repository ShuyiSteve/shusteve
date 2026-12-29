import assert from 'node:assert/strict'
import test from 'node:test'
import { localImages, parseMarkdownFile, replaceLocalImage } from './markdown.ts'

test('front matter wins and a matching heading leaves the body', () => {
  assert.deepEqual(parseMarkdownFile('---\r\ntitle: "Hi"\r\ncategory: Go\r\n---\r\n# Hi\r\n\r\nBody'), {
    title: 'Hi', category: 'Go', content: 'Body',
  })
  assert.equal(parseMarkdownFile('---\ntitle: A\n---\n# B\n').content, '# B\n')
  assert.deepEqual(parseMarkdownFile('\n# Only heading\ntext'), { title: 'Only heading', content: 'text' })
})

test('only images on the computer are listed and replaced', () => {
  const md = '![a](<my pics/a b.png>) ![b](img/c%20d.jpg) ![c](/uploads/1.png) ![d](https://x.y/a.png)'
  assert.deepEqual(localImages(md), ['a b.png', 'c d.jpg'])
  assert.equal(replaceLocalImage('![x](img/c%20d.jpg "t") ![c](/uploads/1.png)', 'c d.jpg', '/uploads/2.jpg'),
    '![x](/uploads/2.jpg "t") ![c](/uploads/1.png)')
})
