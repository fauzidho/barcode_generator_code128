// State Management
let currentMode = 'bulk'; // 'bulk' only now
let currentPreset = 'preset-50-20';
let labelWidth = 50; // mm
let labelHeight = 20; // mm
let labelPadding = 2; // mm
let barcodeHeightVal = 45; // px
let barcodeScaleVal = 2; // px bar width
let showHeader = true;
let showValue = true;
let showPrice = true;
let fontSizes = {
  header: 12,
  value: 14,
  price: 22
};
let printColumns = 1;
let columnGap = 2; // mm

// DOM Elements
const bodyEl = document.documentElement;
const selectPreset = document.getElementById('select-preset');
const customDimsRow = document.getElementById('custom-dims-row');
const inputWidth = document.getElementById('input-width');
const inputHeight = document.getElementById('input-height');
const inputPadding = document.getElementById('input-padding');
const paddingValText = document.getElementById('padding-val');
const selectColumns = document.getElementById('select-columns');
const colGapGroup = document.getElementById('col-gap-group');
const inputGap = document.getElementById('input-gap');

const inputBarcodeHeight = document.getElementById('input-barcode-height');
const inputBarcodeScale = document.getElementById('input-barcode-scale');

const toggleHeaderCheckbox = document.getElementById('toggle-header');
const toggleValueCheckbox = document.getElementById('toggle-value');
const togglePriceCheckbox = document.getElementById('toggle-price');

const fontSizeHeaderInput = document.getElementById('font-size-header');
const fontSizeValueInput = document.getElementById('font-size-value');
const fontSizePriceInput = document.getElementById('font-size-price');

const paperInfoContainer = document.getElementById('paper-info-container');
const bulkPreviewContainer = document.getElementById('bulk-preview-container');
const bulkLabelGrid = document.getElementById('bulk-label-grid');
const bulkCountSpan = document.getElementById('bulk-count');
const inputBulkCsv = document.getElementById('input-bulk-csv');
const viewModeTitle = document.getElementById('view-mode-title');
const printZone = document.getElementById('print-zone');

// Drag and Drop Setup
const dropZone = document.getElementById('drop-zone');
const fileInput = document.getElementById('file-input');

// Initialize App
window.addEventListener('DOMContentLoaded', () => {
  setupEventListeners();
  applyPreset(currentPreset);
  setupDragAndDrop();
  renderBulkItemsList();
  render();
});

// Setup All Interactive Event Listeners
function setupEventListeners() {
  // Printing events: update print zone before browser prints
  window.onbeforeprint = preparePrintZone;
}

// Dimension Presets Control
function applyPreset(preset) {
  currentPreset = preset;
  
  if (preset === 'custom') {
    customDimsRow.style.display = 'flex';
    labelWidth = parseFloat(inputWidth.value) || 50;
    labelHeight = parseFloat(inputHeight.value) || 20;
  } else {
    customDimsRow.style.display = 'none';
    const dims = preset.split('-');
    labelWidth = parseInt(dims[1], 10);
    labelHeight = parseInt(dims[2], 10);
    
    // Sync numerical inputs just in case they switch back to custom
    inputWidth.value = labelWidth;
    inputHeight.value = labelHeight;
  }
  
  // Auto-adjust scale & padding default to optimize layout size
  if (labelWidth <= 35) {
    barcodeScaleVal = 1;
    inputBarcodeScale.value = 1;
    if (labelHeight <= 15) {
      labelPadding = 1;
      inputPadding.value = 1;
      paddingValText.textContent = "1 mm";
    } else {
      labelPadding = 1.5;
      inputPadding.value = 1.5;
      paddingValText.textContent = "1.5 mm";
    }
  } else if (labelWidth < 50) {
    barcodeScaleVal = 1.5;
    inputBarcodeScale.value = 1.5;
    labelPadding = 2;
    inputPadding.value = 2;
    paddingValText.textContent = "2 mm";
  } else {
    barcodeScaleVal = 2;
    inputBarcodeScale.value = 2;
    labelPadding = 2;
    inputPadding.value = 2;
    paddingValText.textContent = "2 mm";
  }
  
  // Auto-adjust fonts to avoid overflow on small labels
  if (labelHeight <= 15) {
    fontSizes.header = 7.5;
    fontSizes.value = 8;
    fontSizes.price = 11;
    barcodeHeightVal = 18;
  } else if (labelHeight <= 20) {
    if (labelWidth <= 30) {
      fontSizes.header = 8;
      fontSizes.value = 9;
      fontSizes.price = 13;
      barcodeHeightVal = 24;
    } else {
      fontSizes.header = 10;
      fontSizes.value = 11;
      fontSizes.price = 16;
      barcodeHeightVal = 30;
    }
  } else if (labelHeight <= 30) {
    fontSizes.header = 12;
    fontSizes.value = 12;
    fontSizes.price = 20;
    barcodeHeightVal = 50;
  } else {
    fontSizes.header = 14;
    fontSizes.value = 14;
    fontSizes.price = 26;
    barcodeHeightVal = 70;
  }
  
  // Sync sliders and number inputs
  fontSizeHeaderInput.value = fontSizes.header;
  fontSizeValueInput.value = fontSizes.value;
  fontSizePriceInput.value = fontSizes.price;
  inputBarcodeHeight.value = barcodeHeightVal;

  updateCSSVariables();
  render();
}

function updateDimensions() {
  labelWidth = parseFloat(inputWidth.value) || 50;
  labelHeight = parseFloat(inputHeight.value) || 20;
  updateCSSVariables();
  render();
}

function updatePadding(val) {
  labelPadding = parseFloat(val);
  paddingValText.textContent = `${val} mm`;
  updateCSSVariables();
  render();
}

function updateBarcodeStyle() {
  barcodeHeightVal = parseInt(inputBarcodeHeight.value, 10) || 45;
  barcodeScaleVal = parseFloat(inputBarcodeScale.value) || 2;
  render();
}

function toggleElement(element, visible) {
  if (element === 'header') {
    showHeader = visible;
    document.getElementById('label-header-element').style.display = visible ? 'block' : 'none';
  } else if (element === 'value') {
    showValue = visible;
    document.getElementById('label-value-element').style.display = visible ? 'block' : 'none';
  } else if (element === 'price') {
    showPrice = visible;
    document.getElementById('label-price-element').style.display = visible ? 'block' : 'none';
  }
  render();
}

function updateFontSizes() {
  fontSizes.header = parseInt(fontSizeHeaderInput.value, 10) || 12;
  fontSizes.value = parseInt(fontSizeValueInput.value, 10) || 14;
  fontSizes.price = parseInt(fontSizePriceInput.value, 10) || 22;
  
  updateCSSVariables();
  render();
}

// Menampilkan panduan kertas secara dinamis sesuai preset terpilih
function updatePaperInfo() {
  if (!paperInfoContainer) return;
  
  let paperTitle = '';
  let paperDetails = '';
  
  switch(currentPreset) {
    case 'preset-33-15':
      paperTitle = 'Kertas Label 33x15mm (2-Up)';
      paperDetails = '<p><strong>Tipe Kertas:</strong> Sticker Thermal Roll 2-Up (Dua Kolom/Baris).</p>' +
                     '<p><strong>Ukuran:</strong> 33mm x 15mm per label (Lebar total roll kertas ±70mm termasuk kertas alas).</p>' +
                     '<p><strong>Rekomendasi:</strong> Sangat ideal untuk barcode barang ritel kecil. Pastikan Anda mengaktifkan pilihan <strong>"2 Kolom (Berdampingan)"</strong> pada opsi Tata Letak Cetak di bawah.</p>';
      break;
    case 'preset-30-20':
      paperTitle = 'Kertas Label 30x20mm (1-Up)';
      paperDetails = '<p><strong>Tipe Kertas:</strong> Sticker Thermal Roll 1-Up (Satu Kolom).</p>' +
                     '<p><strong>Ukuran:</strong> 30mm x 20mm (3cm x 2cm).</p>' +
                     '<p><strong>Rekomendasi:</strong> Ukuran ringkas, sangat cocok untuk label harga kosmetik, perhiasan, aksesoris, atau label obat.</p>';
      break;
    case 'preset-50-20':
      paperTitle = 'Kertas Label 50x20mm (1-Up)';
      paperDetails = '<p><strong>Tipe Kertas:</strong> Sticker Thermal Roll 1-Up (Satu Kolom).</p>' +
                     '<p><strong>Ukuran:</strong> 50mm x 20mm (5cm x 2cm).</p>' +
                     '<p><strong>Rekomendasi:</strong> Ukuran standar minimarket/ritel untuk label barcode produk, label rak (shelf label), atau barcode barang umum.</p>';
      break;
    case 'preset-40-30':
      paperTitle = 'Kertas Label 40x30mm (1-Up)';
      paperDetails = '<p><strong>Tipe Kertas:</strong> Sticker Thermal Roll 1-Up (Satu Kolom).</p>' +
                     '<p><strong>Ukuran:</strong> 40mm x 30mm (4cm x 3cm).</p>' +
                     '<p><strong>Rekomendasi:</strong> Format kotak kompak, cocok jika nama produk cukup panjang dan membutuhkan keterbacaan harga yang jelas.</p>';
      break;
    case 'preset-58-30':
      paperTitle = 'Kertas Label/Stiker 58x30mm';
      paperDetails = '<p><strong>Tipe Kertas:</strong> Sticker Thermal Roll 1-Up atau Kertas Sticker Thermal Continuous roll lebar 58mm.</p>' +
                     '<p><strong>Ukuran:</strong> 58mm x 30mm (5.8cm x 3cm).</p>' +
                     '<p><strong>Rekomendasi:</strong> Cocok untuk digunakan pada printer thermal mini bluetooth/portable ukuran 58mm yang diisi roll kertas stiker continuous.</p>';
      break;
    case 'preset-80-50':
      paperTitle = 'Kertas Label 80x50mm (1-Up)';
      paperDetails = '<p><strong>Tipe Kertas:</strong> Sticker Thermal Roll 1-Up (Satu Kolom).</p>' +
                     '<p><strong>Ukuran:</strong> 80mm x 50mm (8cm x 5cm).</p>' +
                     '<p><strong>Rekomendasi:</strong> Label ukuran besar, ideal untuk label pengiriman barang (shipping label/resi mini), label inventarisasi aset besar, atau penanda box/dus logistik.</p>';
      break;
    case 'custom':
    default:
      paperTitle = `Kertas Kustom (${labelWidth}x${labelHeight}mm)`;
      paperDetails = `<p><strong>Tipe Kertas:</strong> Sticker Thermal dengan dimensi kustom.</p>` +
                     `<p><strong>Ukuran saat ini:</strong> ${labelWidth}mm x ${labelHeight}mm.</p>` +
                     `<p><strong>Rekomendasi:</strong> Pastikan Anda menggunakan roll kertas stiker thermal dengan lebar yang sesuai, dan lakukan kalibrasi sensor printer agar baris cetak pas dan tidak terpotong.</p>`;
      break;
  }
  
  paperInfoContainer.innerHTML = `
    <div class="paper-info-title">
      <span>${paperTitle}</span>
    </div>
    <div class="paper-info-content">
      ${paperDetails}
    </div>
  `;
}

// Sync JavaScript state to CSS variables in document root
function updateCSSVariables() {
  bodyEl.style.setProperty('--label-width-mm', labelWidth);
  bodyEl.style.setProperty('--label-height-mm', labelHeight);
  bodyEl.style.setProperty('--label-padding-mm', labelPadding);
  
  bodyEl.style.setProperty('--font-size-header', `${fontSizes.header}px`);
  bodyEl.style.setProperty('--font-size-value', `${fontSizes.value}px`);
  bodyEl.style.setProperty('--font-size-price', `${fontSizes.price}px`);

  // Auto-adjust preview zoom level depending on label dimensions to fit viewport nicely
  let zoom = 4.5;
  if (labelWidth > 80) zoom = 3.0;
  else if (labelWidth > 60) zoom = 3.8;
  else if (labelWidth < 45) zoom = 5.2;
  bodyEl.style.setProperty('--preview-zoom', zoom);
  
  updatePrintVariables();
  updatePaperInfo();
}

function updatePrintVariables() {
  bodyEl.style.setProperty('--gap-width-mm', columnGap);
  if (printColumns === 2) {
    bodyEl.style.setProperty('--page-width-print', `calc((var(--label-width-mm) * 2 + var(--gap-width-mm)) * 1mm)`);
  } else {
    bodyEl.style.setProperty('--page-width-print', `calc(var(--label-width-mm) * 1mm)`);
  }
  bodyEl.style.setProperty('--page-height-print', `calc(var(--label-height-mm) * 1mm)`);
  
  if (bulkLabelGrid) {
    bulkLabelGrid.classList.toggle('columns-1', printColumns === 1);
    bulkLabelGrid.classList.toggle('columns-2', printColumns === 2);
  }
}

function updatePrintColumns(val) {
  printColumns = parseInt(val, 10);
  colGapGroup.style.display = printColumns === 2 ? 'block' : 'none';
  updateCSSVariables();
}

function updateGap() {
  columnGap = parseFloat(inputGap.value) || 2;
  updateCSSVariables();
}

// ----------------------------------------------------
// RENDERING PIPELINE
// ----------------------------------------------------
// Global bulk items list initialized with default product quantities
let bulkItems = [
  { title: 'Aglone Kue Basah 10.000', barcode: '000000001465', price: 'Rp. 10.000', qty: 5 },
  { title: 'Kopi Susu Gula Aren', barcode: '000000001466', price: 'Rp. 15.000', qty: 4 },
  { title: 'Roti Bakar Cokelat Keju', barcode: '000000001467', price: 'Rp. 12.500', qty: 2 }
];

function render() {
  renderBulkLabels();
}

// Bulk Labels Render
function renderBulkLabels() {
  const bulkData = getExpandedBulkLabels();
  bulkLabelGrid.innerHTML = '';
  bulkCountSpan.textContent = bulkData.length;

  if (bulkData.length === 0) {
    bulkLabelGrid.innerHTML = '<div class="grid-empty-state">Tidak ada data label yang valid. Tambahkan label di atas untuk melihat pratinjau.</div>';
    return;
  }

  bulkData.forEach((row, index) => {
    // Generate container card wrapper
    const cardWrapper = document.createElement('div');
    cardWrapper.className = 'bulk-card-wrapper';
    
    // Create card element representing physical sticker
    const stickerCard = document.createElement('div');
    stickerCard.className = 'sticker-label-card';
    
    // Label internal content structure
    const contentDiv = document.createElement('div');
    contentDiv.className = 'label-content';
    
    // Header (Title)
    const headerDiv = document.createElement('div');
    headerDiv.className = 'label-header';
    headerDiv.textContent = row.title || ' ';
    headerDiv.style.display = showHeader ? 'block' : 'none';
    contentDiv.appendChild(headerDiv);
    
    // Barcode SVG Wrapper
    const barcodeWrapper = document.createElement('div');
    barcodeWrapper.className = 'label-barcode-wrapper';
    const svgEl = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    barcodeWrapper.appendChild(svgEl);
    contentDiv.appendChild(barcodeWrapper);

    // Barcode code text value (under barcode wrapper)
    const valDiv = document.createElement('div');
    valDiv.className = 'label-value';
    valDiv.textContent = row.barcode || '';
    valDiv.style.display = showValue ? 'block' : 'none';
    contentDiv.appendChild(valDiv);
    
    // Price Element
    const priceDiv = document.createElement('div');
    priceDiv.className = 'label-price';
    priceDiv.textContent = row.price || ' ';
    priceDiv.style.display = showPrice ? 'block' : 'none';
    contentDiv.appendChild(priceDiv);
    
    stickerCard.appendChild(contentDiv);
    cardWrapper.appendChild(stickerCard);
    
    // Bulk Card HUD / details below sticker
    const infoDiv = document.createElement('div');
    infoDiv.className = 'bulk-card-info';
    infoDiv.innerHTML = `
      <span class="bulk-card-index">#${index + 1}</span>
      <span class="bulk-card-val">${row.barcode || 'Kosong'}</span>
    `;
    cardWrapper.appendChild(infoDiv);
    
    bulkLabelGrid.appendChild(cardWrapper);
    
    // Call JsBarcode directly on the DOM element reference
    try {
      if (row.barcode) {
        JsBarcode(svgEl, row.barcode.trim(), {
          format: "CODE128",
          width: barcodeScaleVal,
          height: barcodeHeightVal,
          displayValue: false,
          margin: 0,
          background: "transparent",
          lineColor: "#000000"
        });
        svgEl.setAttribute("preserveAspectRatio", "xMidYMid Meet");
      } else {
        const dummyId = `empty-svg-${index}`;
        svgEl.id = dummyId;
        clearBarcodeSvg(`#${dummyId}`);
      }
    } catch (e) {
      const dummyId = `err-svg-${index}`;
      svgEl.id = dummyId;
      showBarcodeError(`#${dummyId}`, "Format Salah");
    }
  });
}

// Rebuilds DOM list of cards in sidebar
function renderBulkItemsList() {
  const container = document.getElementById('bulk-items-list-container');
  if (!container) return;
  
  container.innerHTML = '';
  
  if (bulkItems.length === 0) {
    container.innerHTML = '<div style="text-align:center; padding:15px; color:var(--text-secondary); font-size:0.8rem; border:1px dashed var(--border-color); border-radius:8px;">Belum ada label produk yang ditambahkan.</div>';
    return;
  }

  bulkItems.forEach((item, idx) => {
    const card = document.createElement('div');
    card.className = 'bulk-item-card';
    
    card.innerHTML = `
      <div class="bulk-item-card-row-1">
        <input type="text" class="input-title" placeholder="Nama Produk" value="${escapeHtmlAttribute(item.title)}">
      </div>
      <div class="bulk-item-card-row-2">
        <input type="text" class="input-barcode" placeholder="Barcode" value="${escapeHtmlAttribute(item.barcode)}">
        <input type="text" class="input-price" placeholder="Harga" value="${escapeHtmlAttribute(item.price)}">
        <input type="number" class="input-qty" placeholder="Qty" value="${item.qty}" min="1">
        <button class="bulk-item-delete-btn" title="Hapus produk" style="font-size: 1.4rem; line-height: 1; padding: 2px 8px;">
          &times;
        </button>
      </div>
    `;
    
    const titleInput = card.querySelector('.input-title');
    const barcodeInput = card.querySelector('.input-barcode');
    const priceInput = card.querySelector('.input-price');
    const qtyInput = card.querySelector('.input-qty');
    const deleteBtn = card.querySelector('.bulk-item-delete-btn');
    
    titleInput.addEventListener('input', () => {
      bulkItems[idx].title = titleInput.value;
      renderBulkLabels(); // updates grid preview in real-time, keeping sidebar cursor focus!
    });
    
    barcodeInput.addEventListener('input', () => {
      bulkItems[idx].barcode = barcodeInput.value;
      renderBulkLabels();
    });
    
    priceInput.addEventListener('input', () => {
      bulkItems[idx].price = priceInput.value;
      renderBulkLabels();
    });
    
    qtyInput.addEventListener('input', () => {
      bulkItems[idx].qty = parseInt(qtyInput.value, 10) || 1;
      renderBulkLabels();
    });
    
    deleteBtn.addEventListener('click', () => {
      deleteBulkItem(idx);
    });
    
    container.appendChild(card);
  });
}

function escapeHtmlAttribute(str) {
  return (str || '').replace(/"/g, '&quot;');
}

function addBulkItemRow(item) {
  const newItem = item || { title: '', barcode: '', price: '', qty: 1 };
  bulkItems.push(newItem);
  renderBulkItemsList();
  render();
  
  const container = document.getElementById('bulk-items-list-container');
  if (container) {
    container.scrollTop = container.scrollHeight;
  }
}

function deleteBulkItem(idx) {
  bulkItems.splice(idx, 1);
  renderBulkItemsList();
  render();
}

function clearBulkItems() {
  bulkItems = [];
  renderBulkItemsList();
  render();
}

// Flat duplicate items by quantity
function getExpandedBulkLabels() {
  const flatList = [];
  bulkItems.forEach(item => {
    const qty = parseInt(item.qty, 10) || 1;
    for (let i = 0; i < qty; i++) {
      flatList.push({
        title: item.title,
        barcode: item.barcode,
        price: item.price
      });
    }
  });
  return flatList;
}

// Advanced CSV parser
function importRawCsv() {
  const textarea = document.getElementById('input-bulk-csv');
  if (!textarea) return;
  const rawText = textarea.value.trim();
  if (!rawText) return;
  
  const lines = rawText.split('\n');
  lines.forEach(line => {
    let cols = [];
    if (line.includes('\t')) {
      cols = line.split('\t');
    } else {
      cols = line.split(',');
    }
    cols = cols.map(c => c.trim());
    
    if (cols.length > 0 && cols[0] !== '') {
      let title = '';
      let barcode = '';
      let price = '';
      let qty = 1;
      
      if (cols.length >= 4) {
        title = cols[0];
        barcode = cols[1];
        price = cols[2];
        qty = parseInt(cols[3], 10) || 1;
      } else if (cols.length === 3) {
        title = cols[0];
        barcode = cols[1];
        price = cols[2];
      } else if (cols.length === 2) {
        title = cols[0];
        barcode = cols[1];
      } else {
        barcode = cols[0];
      }
      
      bulkItems.push({ title, barcode, price, qty });
    }
  });
  
  textarea.value = '';
  renderBulkItemsList();
  render();
}

// Clean helper when barcode string is empty
function clearBarcodeSvg(selector) {
  const svg = document.querySelector(selector);
  if (svg) svg.innerHTML = '';
}

// Error visual fallback inside the barcode SVG canvas
function showBarcodeError(selector, msg) {
  const svg = document.querySelector(selector);
  if (!svg) return;
  
  svg.innerHTML = `
    <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#ef4444" font-size="12" font-family="monospace">
      ${msg}
    </text>
  `;
}

// Load Demo Bulk Data Helper
function loadDemoBulkData() {
  bulkItems = [
    { title: 'Brownies Prima Rasa Cokelat', barcode: '000000001465', price: 'Rp. 35.000', qty: 5 },
    { title: 'Bolu Pandan Keju Spesial', barcode: '000000001466', price: 'Rp. 25.000', qty: 4 },
    { title: 'Kue Lapis Surabaya Kotak', barcode: '000000001467', price: 'Rp. 45.000', qty: 2 },
    { title: 'Roti Bakar Selai Kacang', barcode: '000000001468', price: 'Rp. 15.000', qty: 1 }
  ];
  
  renderBulkItemsList();
  render();
}

// ----------------------------------------------------
// PRINT SETUP LIFECYCLE
// ----------------------------------------------------
// Mempersiapkan zona cetak khusus print media
function preparePrintZone() {
  printZone.innerHTML = '';
  
  const labelList = getExpandedBulkLabels();

  function createCardElement(labelData, idx) {
    const card = document.createElement('div');
    card.className = 'sticker-label-card';
    
    const content = document.createElement('div');
    content.className = 'label-content';
    
    // Product Title Header
    const header = document.createElement('div');
    header.className = 'label-header';
    header.textContent = labelData.title || '';
    header.style.display = showHeader ? 'block' : 'none';
    content.appendChild(header);
    
    // Barcode SVG
    const wrapper = document.createElement('div');
    wrapper.className = 'label-barcode-wrapper';
    
    const svgEl = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    wrapper.appendChild(svgEl);
    content.appendChild(wrapper);
    
    // Value
    const valDiv = document.createElement('div');
    valDiv.className = 'label-value';
    valDiv.textContent = labelData.barcode || '';
    valDiv.style.display = showValue ? 'block' : 'none';
    content.appendChild(valDiv);

    // Price
    const price = document.createElement('div');
    price.className = 'label-price';
    price.textContent = labelData.price || '';
    price.style.display = showPrice ? 'block' : 'none';
    content.appendChild(price);
    
    card.appendChild(content);
    
    // Render the crisp printing version of the barcode using svgEl direct reference
    try {
      if (labelData.barcode) {
        JsBarcode(svgEl, labelData.barcode, {
          format: "CODE128",
          width: barcodeScaleVal,
          height: barcodeHeightVal,
          displayValue: false,
          margin: 0,
          background: "transparent",
          lineColor: "#000000"
        });
        svgEl.setAttribute("preserveAspectRatio", "xMidYMid Meet");
      }
    } catch (e) {
      console.error("Print barcode error for:", labelData.barcode, e);
    }

    return card;
  }

  if (printColumns === 2) {
    for (let i = 0; i < labelList.length; i += 2) {
      const row = document.createElement('div');
      row.className = 'print-row';
      
      // Left label
      const cardLeft = createCardElement(labelList[i], i);
      row.appendChild(cardLeft);
      
      // Right label
      if (i + 1 < labelList.length) {
        const cardRight = createCardElement(labelList[i + 1], i + 1);
        row.appendChild(cardRight);
      } else {
        // Transparent dummy card to keep spacing exact
        const dummyCard = document.createElement('div');
        dummyCard.className = 'sticker-label-card';
        dummyCard.style.visibility = 'hidden';
        row.appendChild(dummyCard);
      }
      
      printZone.appendChild(row);
    }
  } else {
    labelList.forEach((labelData, idx) => {
      const card = createCardElement(labelData, idx);
      printZone.appendChild(card);
    });
  }
}

// ----------------------------------------------------
// EXPORT PIPELINES (PNG & SVG)
// ----------------------------------------------------

// Render Label onto an Offscreen Canvas for crisp raster export
function drawLabelOnCanvas(title, barcode, price, callback) {
  // Convert physical millimetres into export pixels at high DPI (12x scaling factor for sharp 300 DPI resolution)
  const scale = 12;
  const canvasWidth = labelWidth * scale;
  const canvasHeight = labelHeight * scale;
  const padding = labelPadding * scale;
  
  const canvas = document.createElement('canvas');
  canvas.width = canvasWidth;
  canvas.height = canvasHeight;
  const ctx = canvas.getContext('2d');
  
  // Fill clean white background
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);
  
  // Prepare layout components and coordinate boundaries based on proportions
  const innerWidth = canvasWidth - (padding * 2);
  const innerHeight = canvasHeight - (padding * 2);
  
  // Calculate relative font sizes based on browser standard 96 DPI (3.7795px = 1mm)
  const headerFontSize = (fontSizes.header / 3.7795) * scale;
  const valueFontSize = (fontSizes.value / 3.7795) * scale;
  const priceFontSize = (fontSizes.price / 3.7795) * scale;

  // Calculate wrapped lines for product header
  let numHeaderLines = 0;
  let headerLines = [];
  if (showHeader && title) {
    ctx.font = `500 ${headerFontSize}px 'Inter', sans-serif`;
    headerLines = getCanvasWrappedLines(ctx, title, innerWidth);
    numHeaderLines = Math.min(headerLines.length, 2); // cap at 2 lines
  }

  // Header, Value, and Price Heights
  const headerHeight = numHeaderLines > 0 ? headerFontSize * 1.15 * numHeaderLines : 0;
  const valueHeight = showValue && barcode ? valueFontSize * 1.2 : 0;
  const priceHeight = showPrice && price ? priceFontSize * 1.2 : 0;
  
  // Remaining space goes to barcode
  const barcodeTargetHeight = innerHeight - headerHeight - valueHeight - priceHeight;
  
  // Render Barcode using an intermediate Canvas
  if (barcode) {
    const tempBarcodeCanvas = document.createElement('canvas');
    try {
      JsBarcode(tempBarcodeCanvas, barcode, {
        format: "CODE128",
        width: barcodeScaleVal,
        height: barcodeHeightVal,
        displayValue: false, // draw text manually
        margin: 0,
        background: "#ffffff",
        lineColor: "#000000"
      });
      
      const barcodeWidthRatio = tempBarcodeCanvas.width / tempBarcodeCanvas.height;
      let drawHeight = barcodeTargetHeight;
      let drawWidth = drawHeight * barcodeWidthRatio;
      
      if (drawWidth > innerWidth) {
        drawWidth = innerWidth;
        drawHeight = drawWidth / barcodeWidthRatio;
      }
      
      const drawX = padding + (innerWidth - drawWidth) / 2;
      const drawY = padding + headerHeight + (barcodeTargetHeight - drawHeight) / 2;
      
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(tempBarcodeCanvas, drawX, drawY, drawWidth, drawHeight);
      
    } catch (err) {
      console.error("Canvas Barcode Render Error:", err);
      ctx.fillStyle = '#ef4444';
      ctx.font = `${valueFontSize}px monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText("Format Error", canvasWidth / 2, padding + headerHeight + (barcodeTargetHeight / 2));
    }
  }
  
  // 1. Draw Title Header (Wrapped Multi-line)
  if (showHeader && title && numHeaderLines > 0) {
    ctx.font = `500 ${headerFontSize}px 'Inter', sans-serif`;
    ctx.fillStyle = '#000000';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    drawCanvasWrappedText(ctx, headerLines, canvasWidth / 2, padding, headerFontSize * 1.15, 2);
  }

  // 2. Draw Barcode Value Text (Human readable below barcode)
  if (showValue && barcode) {
    ctx.font = `${valueFontSize}px 'Roboto Mono', monospace`;
    ctx.fillStyle = '#000000';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(barcode, canvasWidth / 2, padding + headerHeight + barcodeTargetHeight);
  }
  
  // 3. Draw Price Tag
  if (showPrice && price) {
    ctx.font = `700 ${priceFontSize}px 'Inter', sans-serif`;
    ctx.fillStyle = '#000000';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillText(price, canvasWidth / 2, canvasHeight - padding);
  }
  
  callback(canvas);
}

// Canvas Text Wrapping Helpers
function getCanvasWrappedLines(ctx, text, maxWidth) {
  const words = text.split(' ');
  let line = '';
  const lines = [];
  for (let n = 0; n < words.length; n++) {
    const testLine = line + words[n] + ' ';
    if (ctx.measureText(testLine).width > maxWidth && n > 0) {
      lines.push(line.trim());
      line = words[n] + ' ';
    } else {
      line = testLine;
    }
  }
  lines.push(line.trim());
  return lines;
}

function drawCanvasWrappedText(ctx, lines, x, y, lineHeight, maxLines) {
  const linesToDraw = lines.slice(0, maxLines);
  if (lines.length > maxLines) {
    let lastLine = linesToDraw[linesToDraw.length - 1];
    if (lastLine.length > 3) {
      lastLine = lastLine.substring(0, lastLine.length - 3) + '...';
    } else {
      lastLine += '...';
    }
    linesToDraw[linesToDraw.length - 1] = lastLine;
  }
  for (let i = 0; i < linesToDraw.length; i++) {
    ctx.fillText(linesToDraw[i], x, y + (i * lineHeight));
  }
}

// Helper Promise to wrap canvas drawing callback
function getLabelCanvasPromise(title, barcode, price) {
  return new Promise((resolve) => {
    drawLabelOnCanvas(title, barcode, price, (canvas) => {
      resolve(canvas);
    });
  });
}

// Trigger PNG Download
async function exportPNG() {
  // Hanya ekspor mode Massal (Bulk) dalam bentuk ZIP
  const labels = getExpandedBulkLabels();
  if (labels.length === 0) {
    alert("Tidak ada label untuk diekspor!");
    return;
  }

  const zip = new JSZip();
  const pngBtn = document.querySelector('button[onclick="exportPNG()"]');
  const originalText = pngBtn ? pngBtn.innerHTML : 'PNG (ZIP)';
  
  if (pngBtn) {
    pngBtn.disabled = true;
    pngBtn.innerHTML = 'Membuat ZIP...';
  }

  try {
    for (let i = 0; i < labels.length; i++) {
      const label = labels[i];
      const canvas = await getLabelCanvasPromise(label.title, label.barcode, label.price);
      
      // Convert to PNG blob
      const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
      
      const cleanTitle = (label.title || 'label').replace(/[^a-z0-9]/gi, '_').toLowerCase();
      const filename = `${String(i + 1).padStart(3, '0')}_${cleanTitle}_${label.barcode || 'nobarcode'}.png`;
      
      zip.file(filename, blob);
    }

    const content = await zip.generateAsync({ type: "blob" });
    const url = URL.createObjectURL(content);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `barcode_labels_png.zip`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  } catch (err) {
    console.error("Bulk PNG export error:", err);
    alert("Gagal membuat arsip ZIP PNG.");
  } finally {
    if (pngBtn) {
      pngBtn.disabled = false;
      pngBtn.innerHTML = originalText;
    }
  }
}

// Dynamic SVG markup compiler
function compileSVGString(title, barcodeVal, priceVal, barcodeXml, barcodeWidth, barcodeHeight) {
  const headerFontSizeMm = fontSizes.header / 3.7795;
  const valueFontSizeMm = fontSizes.value / 3.7795;
  const priceFontSizeMm = fontSizes.price / 3.7795;

  let svgHeaderLines = [];
  if (showHeader && title) {
    const tempCanvas = document.createElement('canvas');
    const tempCtx = tempCanvas.getContext('2d');
    tempCtx.font = `500 ${fontSizes.header}px 'Inter', sans-serif`;
    const tempInnerWidthPx = (labelWidth - 2 * labelPadding) * 3.7795;
    svgHeaderLines = getCanvasWrappedLines(tempCtx, title, tempInnerWidthPx);
  }
  const numSvgHeaderLines = Math.min(svgHeaderLines.length, 2);

  const headerHeightMm = numSvgHeaderLines > 0 ? headerFontSizeMm * 1.15 * numSvgHeaderLines : 0;
  const valueHeightMm = showValue && barcodeVal ? valueFontSizeMm * 1.2 : 0;
  const priceHeightMm = showPrice && priceVal ? priceFontSizeMm * 1.2 : 0;

  const innerHeightMm = labelHeight - 2 * labelPadding;
  const barcodeTargetHeightMm = innerHeightMm - headerHeightMm - valueHeightMm - priceHeightMm;

  const ar = barcodeWidth / barcodeHeight;
  let drawHeightMm = barcodeTargetHeightMm;
  let drawWidthMm = drawHeightMm * ar;
  const innerWidthMm = labelWidth - 2 * labelPadding;

  if (drawWidthMm > innerWidthMm) {
    drawWidthMm = innerWidthMm;
    drawHeightMm = drawWidthMm / ar;
  }

  const barcodeXMm = labelPadding + (innerWidthMm - drawWidthMm) / 2;
  const barcodeYMm = labelPadding + headerHeightMm + (barcodeTargetHeightMm - drawHeightMm) / 2;

  const scaleX = drawWidthMm / barcodeWidth;
  const scaleY = drawHeightMm / barcodeHeight;

  let svgContent = `<svg xmlns="http://www.w3.org/2000/svg" width="${labelWidth}mm" height="${labelHeight}mm" viewBox="0 0 ${labelWidth} ${labelHeight}">
  <style>
    .bg { fill: #ffffff; }
    .text-title { font-family: 'Inter', sans-serif; font-size: ${headerFontSizeMm}; font-weight: 500; text-anchor: middle; fill: #000000; }
    .text-value { font-family: 'Roboto Mono', monospace; font-size: ${valueFontSizeMm}; font-weight: 500; text-anchor: middle; fill: #000000; }
    .text-price { font-family: 'Inter', sans-serif; font-size: ${priceFontSizeMm}; font-weight: 700; text-anchor: middle; fill: #000000; }
  </style>
  <rect class="bg" width="100%" height="100%" />`;

  if (showHeader && title && numSvgHeaderLines > 0) {
    svgContent += `\n  <text class="text-title" x="50%" y="${labelPadding}">`;
    for (let i = 0; i < numSvgHeaderLines; i++) {
      let textToDraw = svgHeaderLines[i];
      if (i === numSvgHeaderLines - 1 && svgHeaderLines.length > numSvgHeaderLines) {
        textToDraw = textToDraw.substring(0, Math.max(0, textToDraw.length - 3)) + '...';
      }
      svgContent += `\n    <tspan x="50%" dy="${i === 0 ? headerFontSizeMm * 0.95 : headerFontSizeMm * 1.15}">${escapeXml(textToDraw)}</tspan>`;
    }
    svgContent += `\n  </text>`;
  }
  
  svgContent += `\n  <g transform="translate(${barcodeXMm}, ${barcodeYMm}) scale(${scaleX}, ${scaleY})">
      ${barcodeXml}
    </g>`;

  if (showValue && barcodeVal) {
    svgContent += `\n  <text class="text-value" x="50%" y="${labelPadding + headerHeightMm + barcodeTargetHeightMm + (valueFontSizeMm * 0.95)}">${escapeXml(barcodeVal)}</text>`;
  }

  if (showPrice && priceVal) {
    svgContent += `\n  <text class="text-price" x="50%" y="${labelHeight - labelPadding}">${escapeXml(priceVal)}</text>`;
  }

  svgContent += `\n</svg>`;
  return svgContent;
}

// Compiles a single SVG output using in-memory elements
function compileSingleSVG(title, barcodeVal, priceVal) {
  const svgEl = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svgEl.style.position = 'absolute';
  svgEl.style.left = '-9999px';
  document.body.appendChild(svgEl);

  try {
    if (barcodeVal) {
      JsBarcode(svgEl, barcodeVal, {
        format: "CODE128",
        width: barcodeScaleVal,
        height: barcodeHeightVal,
        displayValue: false,
        margin: 0,
        background: "transparent",
        lineColor: "#000000"
      });
    }
    
    const barcodeXml = svgEl.innerHTML;
    const barcodeBox = svgEl.getBBox();
    const barcodeWidth = svgEl.getAttribute("width") || barcodeBox.width || 100;
    const barcodeHeight = svgEl.getAttribute("height") || barcodeBox.height || 40;

    return compileSVGString(title, barcodeVal, priceVal, barcodeXml, barcodeWidth, barcodeHeight);
  } catch (err) {
    console.error("SVG JsBarcode generation error:", err);
    return "";
  } finally {
    document.body.removeChild(svgEl);
  }
}

// Trigger Vector SVG Export
async function exportSVG() {
  // Hanya ekspor mode Massal (Bulk) dalam bentuk ZIP
  const labels = getExpandedBulkLabels();
  if (labels.length === 0) {
    alert("Tidak ada label untuk diekspor!");
    return;
  }

  const zip = new JSZip();
  const svgBtn = document.querySelector('button[onclick="exportSVG()"]');
  const originalText = svgBtn ? svgBtn.innerHTML : 'SVG (ZIP)';
  
  if (svgBtn) {
    svgBtn.disabled = true;
    svgBtn.innerHTML = 'Membuat ZIP...';
  }

  try {
    for (let i = 0; i < labels.length; i++) {
      const label = labels[i];
      const svgContent = compileSingleSVG(label.title, label.barcode, label.price);
      if (!svgContent) continue;
      
      const cleanTitle = (label.title || 'label').replace(/[^a-z0-9]/gi, '_').toLowerCase();
      const filename = `${String(i + 1).padStart(3, '0')}_${cleanTitle}_${label.barcode || 'nobarcode'}.svg`;
      
      zip.file(filename, svgContent);
    }

    const content = await zip.generateAsync({ type: "blob" });
    const url = URL.createObjectURL(content);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `barcode_labels_svg.zip`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  } catch (err) {
    console.error("Bulk SVG export error:", err);
    alert("Gagal membuat arsip ZIP SVG.");
  } finally {
    if (svgBtn) {
      svgBtn.disabled = false;
      svgBtn.innerHTML = originalText;
    }
  }
}

// Escape special characters to render correct XML
function escapeXml(unsafe) {
  return unsafe.replace(/[<>&'"]/g, function (c) {
    switch (c) {
      case '<': return '&lt;';
      case '>': return '&gt;';
      case '&': return '&amp;';
      case '\'': return '&apos;';
      case '"': return '&quot;';
    }
  });
}

// ----------------------------------------------------
// CSV FILE UPLOAD & PARSING
// ----------------------------------------------------
function setupDragAndDrop() {
  // Prevent defaults for drag events
  ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
    dropZone.addEventListener(eventName, preventDefaults, false);
  });
  
  function preventDefaults(e) {
    e.preventDefault();
    e.stopPropagation();
  }

  // Handle active drag classes
  ['dragenter', 'dragover'].forEach(eventName => {
    dropZone.addEventListener(eventName, () => dropZone.classList.add('dragover'), false);
  });

  ['dragleave', 'drop'].forEach(eventName => {
    dropZone.addEventListener(eventName, () => dropZone.classList.remove('dragover'), false);
  });

  // Handle dropped files
  dropZone.addEventListener('drop', (e) => {
    const dt = e.dataTransfer;
    const files = dt.files;
    handleUploadedFiles(files);
  });

  // Handle input click file selection
  fileInput.addEventListener('change', () => {
    handleUploadedFiles(fileInput.files);
  });
  
  dropZone.addEventListener('click', () => {
    fileInput.click();
  });
}

function handleUploadedFiles(files) {
  if (files.length === 0) return;
  const file = files[0];
  
  const reader = new FileReader();
  reader.onload = (e) => {
    const rawText = e.target.result.trim();
    if (!rawText) return;
    
    const lines = rawText.split('\n');
    lines.forEach(line => {
      let cols = [];
      if (line.includes('\t')) {
        cols = line.split('\t');
      } else {
        cols = line.split(',');
      }
      cols = cols.map(c => c.trim());
      
      if (cols.length > 0 && cols[0] !== '') {
        let title = '';
        let barcode = '';
        let price = '';
        let qty = 1;
        
        if (cols.length >= 4) {
          title = cols[0];
          barcode = cols[1];
          price = cols[2];
          qty = parseInt(cols[3], 10) || 1;
        } else if (cols.length === 3) {
          title = cols[0];
          barcode = cols[1];
          price = cols[2];
        } else if (cols.length === 2) {
          title = cols[0];
          barcode = cols[1];
        } else {
          barcode = cols[0];
        }
        
        bulkItems.push({ title, barcode, price, qty });
      }
    });
    
    if (currentMode !== 'bulk') {
      switchMode('bulk');
    } else {
      renderBulkItemsList();
      render();
    }
  };
  reader.readAsText(file);
}
