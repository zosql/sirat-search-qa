import copy,json,pathlib,tempfile,unittest,xml.etree.ElementTree as ET
import build
ROOT=pathlib.Path(__file__).parent/'fixtures'
ITEMS=json.loads((ROOT/'articles.json').read_text())
class BuildTests(unittest.TestCase):
 def validate(self,mut):
  x=copy.deepcopy(ITEMS);mut(x);return build.validate(x,ROOT,True)
 def bad(self,mut):
  with self.assertRaises((ValueError,TypeError,KeyError)):self.validate(mut)
 def test_duplicate_slug(self):self.bad(lambda x:x[1].update(slug=x[0]['slug']))
 def test_duplicate_id(self):self.bad(lambda x:x[1].update(id=x[0]['id']))
 def test_link(self):self.bad(lambda x:x[0].update(body='<a href="javascript:alert(1)">bad</a>'))
 def test_script(self):self.bad(lambda x:x[0].update(body='<script>bad</script>'))
 def test_event(self):self.bad(lambda x:x[0].update(body='<p onclick="bad()">bad</p>'))
 def test_missing_image(self):self.bad(lambda x:x[2]['hero'].update(src='assets/qa-visual/missing.png'))
 def test_missing_alt(self):self.bad(lambda x:x[2]['hero'].update(alt=''))
 def test_original_pair(self):self.bad(lambda x:x[2].pop('original_link'))
 def test_date(self):self.bad(lambda x:x[0].update(modified='2026-01-01'))
 def test_pin(self):self.bad(lambda x:x[0].update(pin=-1))
 def test_draft(self):self.bad(lambda x:x[0].update(status='draft'))
 def test_sort(self):self.assertEqual(self.validate(lambda x:None)[0]['id'],'qa-long')
 def test_date_and_archive(self):
  self.assertEqual(build.human('2026-05-30'),'30 May 2026');self.assertEqual(build.month('2026-05'),'May 2026')
 def test_qa_output(self):
  with tempfile.TemporaryDirectory() as d:
   o=pathlib.Path(d)/'blog';build.build(ROOT/'articles.json',o)
   html=(o/'index.html').read_text();self.assertIn('December 2026</option>',html);self.assertIn('value="2026-12"',html)
   for p in o.glob('*/index.html'):
    s=p.read_text();self.assertIn('noindex,nofollow,noarchive',s);self.assertIn('data-mode="qa"',s);self.assertIn('AI model training are permitted',s);self.assertNotIn('googletagmanager.com',s)
   self.assertNotIn('class="hero-image"',(o/'qa-short-post/index.html').read_text());self.assertIn('class="hero-image"',(o/'qa-visual-post/index.html').read_text())
   ET.parse(o/'feed.xml');self.assertIn('2026-12-01',(o/'qa-visual-post/index.html').read_text())
 def test_production_fixture_rejected(self):
  with self.assertRaises(ValueError):build.validate(copy.deepcopy(ITEMS),ROOT,False)
if __name__=='__main__':unittest.main(verbosity=2)
