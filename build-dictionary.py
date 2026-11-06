import csv,json,re,hashlib
from pathlib import Path
source=Path('fixtures/ecdict.csv'); target=Path('dist/dictionary');target.mkdir(exist_ok=True)
shards={c:{} for c in 'abcdefghijklmnopqrstuvwxyz'}
for row in csv.DictReader(source.open(encoding='utf-8-sig',newline='')):
 word=row['word'].strip().lower()
 if not re.fullmatch('[a-z]{2,18}',word):continue
 zh=row.get('translation','').replace('\\n','；').strip()
 if not re.search('[\u3400-\u9fff]',zh):continue
 en=row.get('definition','').replace('\\n','\n').strip()
 definitions=[d.strip() for d in en.splitlines() if d.strip()]
 definition=next((d for d in definitions if not re.search(r'\b'+re.escape(word)+r'\b',d,re.I)),definitions[0] if definitions else '')
 shards[word[0]][word]=[zh[:220],definition[:300]]
for letter,entries in shards.items():(target/f'{letter}.json').write_text(json.dumps(entries,ensure_ascii=False,separators=(',',':')),encoding='utf-8')
metadata={'source':'https://github.com/skywind3000/ECDICT','license':'MIT','source_sha256':hashlib.sha256(source.read_bytes()).hexdigest(),'entries':sum(map(len,shards.values()))}
(target/'metadata.json').write_text(json.dumps(metadata,indent=2),encoding='utf-8')
print(json.dumps({**metadata,'bytes':sum(p.stat().st_size for p in target.glob('*.json'))}))
