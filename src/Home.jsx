import React, { useState, useEffect } from "react";
import { jsPDF } from "jspdf";
import "./Home.css";

function Home() {
  const [images, setImages] = useState([]); // Array for multiple images
  const [pdfUrl, setPdfUrl] = useState(null);

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;

    setPdfUrl(null); // reset old PDF

    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () =>
        setImages((prev) => [...prev, reader.result]);
      reader.readAsDataURL(file);
    });
  };

  const convertToPDF = () => {
    if (!images.length) return;

    const pdf = new jsPDF();
    const margin = 20;
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const usableWidth = pageWidth - margin * 2;
    const usableHeight = pageHeight - margin * 2;

    images.forEach((img, index) => {
      const imgProps = pdf.getImageProperties(img);

      let imgWidth = usableWidth;
      let imgHeight = (imgProps.height * imgWidth) / imgProps.width;

      if (imgHeight > usableHeight) {
        imgHeight = usableHeight;
        imgWidth = (imgProps.width * imgHeight) / imgProps.height;
      }

      const x = (pageWidth - imgWidth) / 2;
      const y = margin;

      if (index > 0) pdf.addPage(); // add new page for each image
      pdf.addImage(img, "JPEG", x, y, imgWidth, imgHeight);
    });

    const pdfBlob = pdf.output("blob");
    const url = URL.createObjectURL(pdfBlob);
    setPdfUrl(url);
  };

  const downloadPDF = () => {
    const link = document.createElement("a");
    link.href = pdfUrl;
    link.download = "images.pdf";
    link.click();
  };

  // Cleanup memory
  useEffect(() => {
    return () => {
      if (pdfUrl) URL.revokeObjectURL(pdfUrl);
    };
  }, [pdfUrl]);

  return (
    <div className="container">
      <h1>Images to PDF Converter</h1>

      <input
        type="file"
        accept="image/*"
        multiple
        onChange={handleImageUpload}
      />

      {images.length > 0 && !pdfUrl && (
        <button onClick={convertToPDF}>Convert to PDF</button>
      )}

      {pdfUrl && (
        <>
          <h2>PDF Preview</h2>
          <iframe src={pdfUrl} title="PDF Preview" className="pdf-preview" />
          <button onClick={downloadPDF}>Download PDF</button>
        </>
      )}
    </div>
  );
}

export default Home;
