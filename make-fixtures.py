from pathlib import Path
from openpyxl import Workbook
from docx import Document
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.cidfonts import UnicodeCIDFont
target=Path('fixtures');target.mkdir(exist_ok=True)
w=Workbook();s=w.active;s.append(['word','中文释义','英文解释']);s.append(['journey','旅程','A trip']);s.append(['curious','好奇的','Wanting to know more']);s2=w.create_sheet('More');s2.append(['bright']);w.save(target/'words.xlsx')
d=Document();t=d.add_table(rows=0,cols=3)
for row in [['word','中文释义','英文解释'],['journey','旅程','A trip'],['curious','好奇的','Wanting to know more']]:
 for cell,value in zip(t.add_row().cells,row):cell.text=value
d.add_paragraph('bright');d.save(target/'words.docx')
c=canvas.Canvas(str(target/'words.pdf'));c.drawString(72,750,'journey');c.drawString(72,720,'curious');c.drawString(72,690,'bright');c.save()
c=canvas.Canvas(str(target/'empty.pdf'));c.rect(50,50,100,100);c.save()
(target/'bad.pdf').write_text('invalid pdf')
pdfmetrics.registerFont(UnicodeCIDFont('STSong-Light'))
c=canvas.Canvas(str(target/'bilingual.pdf'));c.setFont('STSong-Light',14);c.drawString(72,750,'journey 旅程');c.drawString(72,720,'curious 好奇的');c.save()
print('Created Excel, Word, text PDF and no-text/corrupt PDF fixtures.')
