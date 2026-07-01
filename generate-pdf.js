import PDFDocument from 'pdfkit';
import fs from 'fs';
import path from 'path';

const doc = new PDFDocument();
const outputPath = path.resolve('input', 'resume.pdf');

if (!fs.existsSync('input')) {
    fs.mkdirSync('input');
}

const stream = fs.createWriteStream(outputPath);
doc.pipe(stream);
doc.fontSize(20).text('John Doe', 100, 100);
doc.fontSize(12).text('Email: john.doe@example.com', 100, 130);
doc.text('Phone: +1234567890', 100, 150);
doc.text('Skills: ReactJS, NodeJS', 100, 170);
doc.end();

stream.on('finish', () => {
    console.log('PDF generated at ' + outputPath);
});
