import fs from 'fs/promises'
import path from 'path'
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib'

const defaultField = { x: 100, y: 100, size: 24 }

const resolveField = (fields, key) => {
  if (!fields || !fields[key]) return defaultField
  return {
    x: fields[key].x ?? defaultField.x,
    y: fields[key].y ?? defaultField.y,
    size: fields[key].size ?? defaultField.size
  }
}

const drawText = (page, font, text, field) => {
  page.drawText(String(text), {
    x: field.x,
    y: field.y,
    size: field.size,
    font,
    color: rgb(0, 0, 0)
  })
}

export const generateCertificatePdf = async ({
  templatePath,
  templateExt,
  fields,
  data
}) => {
  const bytes = await fs.readFile(templatePath)
  let pdfDoc
  let page

  if (templateExt === '.pdf') {
    pdfDoc = await PDFDocument.load(bytes)
    page = pdfDoc.getPages()[0]
  } else {
    pdfDoc = await PDFDocument.create()
    let image
    if (templateExt === '.png') {
      image = await pdfDoc.embedPng(bytes)
    } else {
      image = await pdfDoc.embedJpg(bytes)
    }
    const { width, height } = image.scale(1)
    page = pdfDoc.addPage([width, height])
    page.drawImage(image, { x: 0, y: 0, width, height })
  }

  const font = await pdfDoc.embedFont(StandardFonts.Helvetica)

  drawText(page, font, data.learnerName, resolveField(fields, 'learnerName'))
  drawText(page, font, data.courseName, resolveField(fields, 'courseName'))
  drawText(page, font, data.completionDate, resolveField(fields, 'completionDate'))
  drawText(page, font, data.certificateId, resolveField(fields, 'certificateId'))

  const pdfBytes = await pdfDoc.save()
  const outPath = path.join('uploads', `certificate-${Date.now()}.pdf`)
  await fs.writeFile(outPath, pdfBytes)
  return outPath
}
