import test from 'node:test';
import assert from 'node:assert/strict';
import {parseMarkdown} from '../src/markdown.mjs';

const render=markdown=>parseMarkdown(markdown,{
 owner:'Gear/Equipment/content/humminbird-fish-finder.md',
 maps:{gear:new Map(),kb:new Map(),catches:new Map()},
}).html;

test('L01 Notes table cells render br-delimited hyphens as unordered lists',()=>{
 const html=render('| Button | Description |\n|---|---|\n'+
  '| Power | - Press to turn on<br>- Hold to turn off</br>- Tap for options |');
 assert.match(html,/<td[^>]*>[\s\S]*?<ul>[\s\S]*?<li>Press to turn on<\/li>[\s\S]*?<li>Hold to turn off<\/li>[\s\S]*?<li>Tap for options<\/li>[\s\S]*?<\/ul>[\s\S]*?<\/td>/);
 assert.doesNotMatch(html,/&lt;\/?br/);
});
test('L01 Notes table cells render numeric breaks as ordered lists',()=>{
 const html=render('| Button | Steps |\n|---|---|\n'+
  '| Zoom | 1. Open map<br/>2. Choose level<br />3. Confirm |');
 assert.match(html,/<ol><li>Open map<\/li><li>Choose level<\/li><li>Confirm<\/li><\/ol>/);
});
test('L01 Notes table lists keep link resolution and never enable arbitrary HTML',()=>{
 const html=render('| Button | Steps |\n|---|---|\n'+
  '| Settings | - [Manual](https://example.org/manual)<br>- <script>alert(1)</script> |');
 assert.match(html,/<ul>/);
 assert.match(html,/href="https:\/\/example.org\/manual"/);
 assert.doesNotMatch(html,/<script>/);
 assert.match(html,/&lt;script&gt;/);
 const other=render('Paragraph <br> - not a table list.');
 assert.doesNotMatch(other,/<ul>/);
});


test('Mixed Notes cell: intro, unordered list and marked bold NOTE paragraph',()=>{
 const html=render('| Status | Meaning |\n|---|---|\n'+
  '| MOB tag | Man Overboard (MOB) tag:<br>- **Solid green:** Connected.<br>- **Flashing red:** Connection lost.<br>- **Solid red:** Not connected.<br>- **Flashing yellow:** Override on.<br>- **NOTE:** Example note. |');
 assert.match(html,/<td><p>Man Overboard \(MOB\) tag:<\/p><ul><li><strong>Solid green:<\/strong> Connected\.<\/li><li><strong>Flashing red:<\/strong> Connection lost\.<\/li><li><strong>Solid red:<\/strong> Not connected\.<\/li><li><strong>Flashing yellow:<\/strong> Override on\.<\/li><\/ul><p><strong>NOTE:<\/strong> Example note\.<\/p><\/td>/);
 assert.doesNotMatch(html,/&lt;\/?br/);
});

test('Mixed Notes cell: ordered list starting at 3, with intro and unmarked trailing paragraph',()=>{
 const html=render('| Name | Steps |\n|---|---|\n'+
  '| Example | Procedure:<br/>3. **Open** the menu<br />4. Choose a level</br>**NOTE:** Finish here. |');
 assert.match(html,/<p>Procedure:<\/p><ol start="3"><li><strong>Open<\/strong> the menu<\/li><li>Choose a level<\/li><\/ol><p><strong>NOTE:<\/strong> Finish here\.<\/p>/);
});

test('Mixed Notes cell: numbered NOTE marker is not a numbered step',()=>{
 const html=render('| Steps |\n|---|\n| 1. First<br>2. Second<br>3. **Note:** Separate paragraph. |');
 assert.match(html,/<ol><li>First<\/li><li>Second<\/li><\/ol><p><strong>Note:<\/strong> Separate paragraph\.<\/p>/);
});

test('Mixed lists support alternate bullet markers, ordered parenthesis and plain suffix',()=>{
 const html=render('| Steps |\n|---|\n| Intro<br>* First<br>+ Second<br>7) Third<br>8) Fourth<br>Done. |');
 assert.match(html,/<p>Intro<\/p><ul><li>First<\/li><li>Second<\/li><\/ul><ol start="7"><li>Third<\/li><li>Fourth<\/li><\/ol><p>Done\.<\/p>/);
});

test('Table lists preserve code span and escaped break literals and reference links',()=>{
 const html=render('| Steps |\n|---|\n| Intro<br>- `literal <br>` and \\<br><br>- [Manual][ref] |\n\n[ref]: https://example.org/manual');
 assert.match(html,/<ul><li><code>literal &lt;br&gt;<\/code> and &lt;br&gt;<\/li><li><a href="https:\/\/example.org\/manual"/);
});

test('Table list text still receives ordinary link/image validation and HTML escaping',()=>{
 const source='| Steps |\n|---|\n| Intro<br>- [Manual](https://example.org/manual)<br>- ![Diagram](../assets/diagram.png)<br>- <script>bad()</script><br>**NOTE:** End. |';
 const result=parseMarkdown(source,{
  owner:'Gear/Equipment/content/humminbird-fish-finder.md',
  maps:{gear:new Map(),kb:new Map(),catches:new Map()},
 });
 assert.deepEqual(result.references.map(x=>x.source),['https://example.org/manual','../assets/diagram.png']);
 assert.match(result.html,/&lt;script&gt;bad\(\)&lt;\/script&gt;/);
 assert.doesNotMatch(result.html,/<script>/);
 assert.throws(()=>render('| Steps |\n|---|\n| Intro<br>- ![Bad](https://example.org/image.png)<br>- Second |'),/Remote or unsafe Markdown image/);
});

test('Plain table prose supports line separators and existing br variants',()=>{
 const html=render('| Header<br> Second line |\n|---|\n| One<br> Two<br/>Three<br /> Four</br>Five |');
 assert.match(html,/<th>Header<br>Second line<\/th>/);
 assert.match(html,/<td>One<br>Two<br>Three<br>Four<br>Five<\/td>/);
 assert.doesNotMatch(html,/<ul>|<ol>|&lt;\/?br/);
});

test('Table paragraph separators produce actual paragraphs with inline line breaks',()=>{
 const html=render('| Text |\n|---|\n| **One**<br> *Two*<p> Three<br> Four<P > Five |');
 assert.match(html,/<td><p><strong>One<\/strong><br><em>Two<\/em><\/p><p>Three<br>Four<\/p><p>Five<\/p><\/td>/);
});

test('Line and paragraph separators coexist with accepted list boundaries and bold NOTE',()=>{
 const html=render('| Text |\n|---|\n| Intro<br> More intro<br> - First<br> - Second<br> - **NOTE:** End<br> Detail<p> New paragraph<br> 3. Third<br> 4. Fourth<p> - Prose with literal prefix<br> Next line |');
 assert.match(html,/<td><p>Intro<br>More intro<\/p><ul><li>First<\/li><li>Second<\/li><\/ul><p><strong>NOTE:<\/strong> End<br>Detail<\/p><p>New paragraph<\/p><ol start="3"><li>Third<\/li><li>Fourth<\/li><\/ol><p>- Prose with literal prefix<br>Next line<\/p><\/td>/);
});

test('Paragraph separator closes a list; unmarked line also preserves implicit list termination',()=>{
 const html=render('| Text |\n|---|\n| - One<br> - Two<p> New paragraph<br> Detail<br> - Three<br> Suffix<br> Last line |');
 assert.match(html,/<td><ul><li>One<\/li><li>Two<\/li><\/ul><p>New paragraph<br>Detail<\/p><ul><li>Three<\/li><\/ul><p>Suffix<br>Last line<\/p><\/td>/);
});

test('Code spans, escaped separators, unrelated HTML, and outside-table Markdown remain literal',()=>{
 const html=render('| Text |\n|---|\n| `<p> <br>` and \\<p> \\<br><br> Next<p> <p class="x"> <script>bad()</script> </p> |');
 assert.match(html,/<code>&lt;p&gt; &lt;br&gt;<\/code> and &lt;p&gt; &lt;br&gt;<br>Next/);
 assert.match(html,/&lt;p class=&quot;x&quot;&gt; &lt;script&gt;bad\(\)&lt;\/script&gt; &lt;\/p&gt;/);
 assert.doesNotMatch(html,/<script>|<p class=/);
 const outside=render('Normal <br> and <p> text.  \nNext line.\n\nNext paragraph.');
 assert.match(outside,/<p>Normal &lt;br&gt; and &lt;p&gt; text\.<br\s*\/?>\nNext line\.<\/p>\n<p>Next paragraph\.<\/p>/);
});

test('Keep existing conservative handling of separators inside open inline constructs',()=>{
 const html=render('| Text |\n|---|\n| **One<br> Two**<p> Three |');
 assert.match(html,/<td><strong>One&lt;br&gt; Two<\/strong>&lt;p&gt; Three<\/td>/);
});

test('Table prose breaks retain reference resolution and image safety',()=>{
 const source='| Text |\n|---|\n| [Manual][ref]<br> ![Diagram](../assets/diagram.png)<p> End |\n\n[ref]: https://example.org/manual';
 const result=parseMarkdown(source,{
  owner:'Gear/Equipment/content/humminbird-fish-finder.md',
  maps:{gear:new Map(),kb:new Map(),catches:new Map()},
 });
 assert.deepEqual(result.references.map(x=>x.source),['https://example.org/manual','../assets/diagram.png']);
 assert.match(result.html,/<p><a href="https:\/\/example.org\/manual"[^>]*>Manual<\/a><br><img[^>]*alt="Diagram"[^>]*><\/p><p>End<\/p>/);
 assert.throws(()=>render('| Text |\n|---|\n| One<p> ![Bad](https://example.org/image.png) |'),/Remote or unsafe Markdown image/);
});
