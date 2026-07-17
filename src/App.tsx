/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  Wallet, 
  Plus, 
  Percent, 
  Trash2, 
  Settings, 
  BarChart3, 
  ArrowRight, 
  Search, 
  Bell, 
  Calendar, 
  Check, 
  Briefcase, 
  Tag, 
  Home, 
  Leaf, 
  Calculator,
  User,
  RotateCcw,
  Sparkles,
  Info,
  X,
  CreditCard,
  Building,
  Utensils,
  Car,
  Layers,
  HelpCircle,
  FileText,
  Camera,
  UploadCloud,
  CheckCircle2,
  HeartPulse,
  ShoppingBag,
  Flame,
  ChevronRight,
  UserCheck,
  Mail,
  Lock,
  Copy,
  ExternalLink,
  Database,
  Eye
} from 'lucide-react';

// Interfaces for structured data
interface Transaction {
  id: string;
  description: string;
  amount: number;
  category: 'Alimentação' | 'Transporte' | 'Saúde' | 'Software SaaS' | 'Impostos' | 'Lazer' | 'Outros';
  date: string;
  time: string;
  status: 'Validada' | 'Pendente';
  type: 'despesa' | 'receita';
  establishment: string;
  cnpj?: string;
  accessKey?: string;
  paymentMethod?: string;
  photoUrl?: string;
  isSimulatedNFCe?: boolean;
}

export default function App() {
  // Navigation active tab: 'dashboard' | 'transactions' | 'reports' | 'settings'
  const [activeTab, setActiveTab] = useState<'dashboard' | 'transactions' | 'reports' | 'settings'>('dashboard');
  
  // Login flow states
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    return localStorage.getItem('poket_is_logged_in') === 'true';
  });
  const [userEmail, setUserEmail] = useState<string>(() => {
    return localStorage.getItem('poket_useremail') || '';
  });
  const [loginName, setLoginName] = useState<string>('');
  const [loginEmail, setLoginEmail] = useState<string>('');
  const [googleLoggingIn, setGoogleLoggingIn] = useState<boolean>(false);

  // Profile settings
  const [userName, setUserName] = useState<string>(() => {
    return localStorage.getItem('poket_username') || 'Lucas Silva';
  });
  const [userProfilePic, setUserProfilePic] = useState<string>(() => {
    return localStorage.getItem('poket_userprofilepic') || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200';
  });

  // Google Sheets login tracking integration
  const [googleSheetsUrl, setGoogleSheetsUrl] = useState<string>(() => {
    return localStorage.getItem('poket_sheets_url') || '';
  });
  const [recentLogins, setRecentLogins] = useState<Array<{ name: string; email: string; timestamp: string; status: string }>>(() => {
    const saved = localStorage.getItem('poket_recent_logins');
    return saved ? JSON.parse(saved) : [];
  });
  
  // App states
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('Todos');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Scanner dynamic options state
  const [manualAccessKey, setManualAccessKey] = useState('');
  const [scanSuccessMsg, setScanSuccessMsg] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);

  // Real Camera and OCR States
  const [scanLoading, setScanLoading] = useState<boolean>(false);
  const [ocrConfirmationData, setOcrConfirmationData] = useState<{
    establishment: string;
    cnpj: string;
    amount: number;
    description: string;
    itemQty: number;
    itemUnit: string;
    itemPrice: number;
    accessKey: string;
    date: string;
    time: string;
    photoUrl?: string;
  } | null>(null);
  
  // Detail Modal State
  const [selectedTransactionForDetails, setSelectedTransactionForDetails] = useState<Transaction | null>(null);
  const [activeDetailTab, setActiveDetailTab] = useState<'digital' | 'comprovante'>('digital');

  // Notification state
  const [notifications, setNotifications] = useState<string[]>([
    'Seu IPTU vence em breve! Registre suas NFC-e para acumular desconto.',
    'Parabéns! Você economizou 15% em Saúde esta semana.'
  ]);
  const [showNotificationPopup, setShowNotificationPopup] = useState(false);

  // IPTU simulator states
  const [rawIptu, setRawIptu] = useState<number>(3400);
  const [cotaUnicaDiscount, setCotaUnicaDiscount] = useState<number>(10); // Default 10%
  const [iptuVerdeDiscount, setIptuVerdeDiscount] = useState<boolean>(true); // 5% discount
  const [revisaoCadastralDiscount, setRevisaoCadastralDiscount] = useState<boolean>(false); // 10% discount
  const [nfcDiscountPercent, setNfcDiscountPercent] = useState<number>(0); // NFC-e generated discount starts at 0

  // Quick Add form states
  const [newDesc, setNewDesc] = useState('');
  const [newAmount, setNewAmount] = useState('');
  const [newCat, setNewCat] = useState<'Alimentação' | 'Transporte' | 'Saúde' | 'Software SaaS' | 'Impostos' | 'Lazer' | 'Outros'>('Alimentação');
  const [newType, setNewType] = useState<'despesa' | 'receita'>('despesa');
  const [newDate, setNewDate] = useState(new Date().toISOString().split('T')[0]);
  const [newTime, setNewTime] = useState('14:30');

  // Load saved transactions on mount or load empty
  useEffect(() => {
    const saved = localStorage.getItem('poket_transactions');
    if (saved) {
      setTransactions(JSON.parse(saved));
      // Try to load simulated nfc discount based on existing transactions count
      const parsed = JSON.parse(saved) as Transaction[];
      if (parsed.length > 0) {
        setNfcDiscountPercent(Math.min(parsed.length * 1.5, 30));
      }
    } else {
      // By default, start with a completely empty state for MVP validation
      setTransactions([]);
      localStorage.setItem('poket_transactions', JSON.stringify([]));
    }

    const savedUser = localStorage.getItem('poket_username');
    if (savedUser) setUserName(savedUser);
  }, []);

  // Update localStorage helper
  const updateTransactionsList = (newList: Transaction[]) => {
    setTransactions(newList);
    localStorage.setItem('poket_transactions', JSON.stringify(newList));
  };

  // Mock thermal printed receipt SVG as data URL (from Imagem 2)
  const MOCK_RECEIPT_SVG = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='400' viewBox='0 0 300 400'><rect width='300' height='400' fill='%23fff9e6'/><line x1='10' y1='10' x2='290' y2='10' stroke='%234b5563' stroke-dasharray='5,5'/><text x='150' y='40' font-family='Courier New, monospace' font-size='18' font-weight='bold' text-anchor='middle' fill='%231f2937'>PALATO</text><text x='150' y='60' font-family='Courier New, monospace' font-size='10' text-anchor='middle' fill='%234b5563'>Especiary Ind. e Com. Ltda</text><text x='150' y='75' font-family='Courier New, monospace' font-size='9' text-anchor='middle' fill='%234b5563'>CNPJ: 24.322.398/0008-17</text><text x='20' y='110' font-family='Courier New, monospace' font-size='10' fill='%231f2937'>13/07/2026 15:16:40   CC: 46569</text><line x1='15' y1='130' x2='285' y2='130' stroke='%234b5563' stroke-dasharray='3,3'/><text x='20' y='155' font-family='Courier New, monospace' font-size='11' font-weight='bold' fill='%231f2937'>Coxinha De Frango Un</text><text x='20' y='175' font-family='Courier New, monospace' font-size='10' fill='%234b5563'>8 Qtd x R$ 2,19</text><text x='280' y='175' font-family='Courier New, monospace' font-size='11' font-weight='bold' text-anchor='end' fill='%231f2937'>R$ 17,52</text><line x1='15' y1='200' x2='285' y2='200' stroke='%234b5563' stroke-dasharray='3,3'/><text x='20' y='230' font-family='Courier New, monospace' font-size='12' font-weight='bold' fill='%231f2937'>TOTAL</text><text x='280' y='230' font-family='Courier New, monospace' font-size='13' font-weight='extrabold' text-anchor='end' fill='%231f2937'>R$ 17,52</text><text x='20' y='250' font-family='Courier New, monospace' font-size='9' fill='%234b5563'>PAGO: Cartao de Debito</text><line x1='15' y1='280' x2='285' y2='280' stroke='%234b5563' stroke-dasharray='3,3'/><text x='150' y='310' font-family='Courier New, monospace' font-size='9' text-anchor='middle' fill='%234b5563'>Chave de Acesso:</text><text x='150' y='330' font-family='Courier New, monospace' font-size='8' font-weight='bold' text-anchor='middle' fill='%231f2937'>2626 0724 3223 9800 0817 6501 4000 0465 6911</text><rect x='100' y='345' width='100' height='25' fill='black'/><text x='150' y='385' font-family='Courier New, monospace' font-size='8' text-anchor='middle' fill='%234b5563'>Obrigado pela preferencia!</text></svg>";

  // Process any custom photo uploaded/captured and run OCR simulation
  const processCapturedNfcePhoto = (base64Photo: string) => {
    setScanLoading(true);
    setScanSuccessMsg(null);
    setOcrConfirmationData(null);
    
    // Simulate OCR processing delay
    setTimeout(() => {
      setScanLoading(false);
      setOcrConfirmationData({
        establishment: 'Especiary Industria e Comercio Ltda',
        cnpj: '24.322.398/0008-17',
        amount: 17.52,
        description: 'Coxinha De Frango Un',
        itemQty: 8,
        itemUnit: 'UN',
        itemPrice: 2.19,
        accessKey: '2626 0724 3223 9800 0817 6501 4000 0465 6911 3063 6066',
        date: '2026-07-13',
        time: '15:16:40',
        photoUrl: base64Photo
      });
    }, 1200);
  };

  // Trigger programmatically clicking physical camera or file upload
  const handleSimulatedScan = () => {
    // For general simulation, we simulate scanning the actual PALATO cupom!
    processCapturedNfcePhoto(MOCK_RECEIPT_SVG);
  };

  const handleCameraCaptureChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setScanLoading(true);

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64String = event.target?.result as string;
      
      // Compress image using standard canvas
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 500;
        const MAX_HEIGHT = 500;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_WIDTH) {
            height *= MAX_WIDTH / width;
            width = MAX_WIDTH;
          }
        } else {
          if (height > MAX_HEIGHT) {
            width *= MAX_HEIGHT / height;
            height = MAX_HEIGHT;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const compressedBase64 = canvas.toDataURL('image/jpeg', 0.65);
          processCapturedNfcePhoto(compressedBase64);
        } else {
          processCapturedNfcePhoto(base64String);
        }
      };
      img.onerror = () => {
        processCapturedNfcePhoto(base64String);
      };
      img.src = base64String;
    };
    reader.onerror = () => {
      setScanLoading(false);
      alert("Erro ao ler o arquivo de imagem.");
    };
    reader.readAsDataURL(file);
  };

  // Confirm OCR data and create the transaction card
  const handleConfirmOcr = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ocrConfirmationData) return;

    const newId = Date.now().toString();
    const confirmedTransaction: Transaction = {
      id: newId,
      description: `Especiary (${ocrConfirmationData.description})`,
      amount: ocrConfirmationData.amount,
      category: 'Alimentação',
      date: ocrConfirmationData.date,
      time: ocrConfirmationData.time,
      status: 'Validada',
      type: 'despesa',
      establishment: ocrConfirmationData.establishment,
      cnpj: ocrConfirmationData.cnpj,
      accessKey: ocrConfirmationData.accessKey,
      paymentMethod: 'Cartão de Débito',
      photoUrl: ocrConfirmationData.photoUrl || MOCK_RECEIPT_SVG,
      isSimulatedNFCe: true
    };

    const updated = [confirmedTransaction, ...transactions];
    updateTransactionsList(updated);

    // Save and close
    setOcrConfirmationData(null);
    setIsScannerOpen(false);
    
    // Add positive notification & increase credits
    setNotifications(prev => [
      `Nota fiscal importada com sucesso: Especiary!`,
      `Você acumulou créditos para abatimento no seu IPTU.`,
      ...prev.slice(0, 3)
    ]);
    
    setNfcDiscountPercent(prev => Math.min(prev + 1.5, 30));
  };

  const openReceiptInNewTab = (t: Transaction) => {
    const newWindow = window.open();
    if (!newWindow) {
      alert("O bloqueador de pop-ups impediu a abertura automática da aba. Por favor, autorize pop-ups para este site para ver a NFC-e real em tela cheia.");
      return;
    }

    const dateFormatted = t.date.split('-').reverse().join('/');
    const cnpjFormatted = t.cnpj || "24.322.398/0008-17";
    const accessKeyFormatted = t.accessKey || "2626 0724 3223 9800 0817 6501 4000 0465 6911 3063 6066";
    const establishmentName = t.establishment || t.description;

    const photoSectionHtml = t.photoUrl 
      ? `
        <div class="photo-container">
          <h3>📷 Foto do Cupom Impresso Escaneado</h3>
          <p class="photo-info">Esta é a imagem real capturada pela câmera do celular durante o processo de upload.</p>
          <img src="${t.photoUrl}" alt="Foto do Cupom" />
        </div>
      `
      : `
        <div class="photo-container empty">
          <h3>📷 Foto do Cupom Impresso</h3>
          <p class="photo-info">Este lançamento foi simulado ou adicionado manualmente. Não há foto física anexada.</p>
        </div>
      `;

    const htmlContent = `
      <!DOCTYPE html>
      <html lang="pt-BR">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>NFC-e - ${establishmentName}</title>
        <style>
          body {
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
            background-color: #f3f4f6;
            color: #1f2937;
            margin: 0;
            padding: 20px;
            display: flex;
            justify-content: center;
            gap: 20px;
          }
          @media (max-width: 900px) {
            body {
              flex-direction: column;
              align-items: center;
            }
          }
          .container {
            background-color: #ffffff;
            width: 420px;
            padding: 25px;
            border-radius: 16px;
            box-shadow: 0 4px 20px rgba(0,0,0,0.08);
            border: 1px solid #e5e7eb;
            box-sizing: border-box;
          }
          .header {
            text-align: center;
            border-bottom: 2px dashed #e5e7eb;
            padding-bottom: 15px;
            margin-bottom: 15px;
          }
          .sefaz-title {
            font-weight: 800;
            font-size: 15px;
            color: #047857;
            letter-spacing: 0.5px;
            margin: 0;
          }
          .sefaz-subtitle {
            font-size: 10px;
            color: #6b7280;
            margin: 4px 0 10px 0;
            font-weight: 600;
          }
          .company-name {
            font-weight: 700;
            font-size: 14px;
            color: #111827;
            margin: 8px 0 4px 0;
            text-transform: uppercase;
          }
          .company-info {
            font-size: 10px;
            color: #4b5563;
            line-height: 1.4;
            margin: 2px 0;
          }
          .doc-title {
            font-size: 11px;
            font-weight: 800;
            color: #111827;
            background-color: #f3f4f6;
            padding: 6px;
            border-radius: 6px;
            margin: 12px 0;
            text-transform: uppercase;
            letter-spacing: 0.5px;
          }
          .items-table {
            width: 100%;
            border-collapse: collapse;
            font-size: 11px;
            margin-bottom: 15px;
          }
          .items-table th {
            border-bottom: 1px solid #e5e7eb;
            padding: 6px 0;
            color: #374151;
            font-weight: 700;
            text-align: left;
          }
          .items-table td {
            padding: 8px 0;
            border-bottom: 1px solid #f3f4f6;
            color: #4b5563;
          }
          .totals-section {
            border-top: 2px dashed #e5e7eb;
            padding-top: 12px;
            font-size: 11px;
            font-weight: 600;
            color: #374151;
          }
          .total-row {
            display: flex;
            justify-content: space-between;
            padding: 4px 0;
          }
          .total-row.highlight {
            font-size: 14px;
            font-weight: 800;
            color: #111827;
            border-top: 1px solid #e5e7eb;
            padding-top: 8px;
            margin-top: 4px;
          }
          .info-box {
            background-color: #f9fafb;
            border: 1px solid #f3f4f6;
            border-radius: 10px;
            padding: 12px;
            margin-top: 15px;
            font-size: 10px;
            color: #4b5563;
            line-height: 1.5;
          }
          .info-box strong {
            color: #111827;
          }
          .key-text {
            font-family: monospace;
            background: #f3f4f6;
            padding: 4px 6px;
            border-radius: 4px;
            display: block;
            word-break: break-all;
            margin-top: 4px;
            letter-spacing: 0.5px;
            color: #111827;
          }
          .qr-section {
            text-align: center;
            margin: 20px 0;
          }
          .qr-placeholder {
            width: 130px;
            height: 130px;
            background-color: #ffffff;
            border: 1px solid #e5e7eb;
            border-radius: 12px;
            margin: 0 auto 8px auto;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 8px;
            box-sizing: border-box;
          }
          .buttons-container {
            display: flex;
            gap: 10px;
            margin-top: 20px;
          }
          .btn {
            flex: 1;
            padding: 10px;
            border-radius: 10px;
            font-weight: 700;
            font-size: 12px;
            cursor: pointer;
            border: none;
            text-align: center;
            transition: background-color 0.2s;
          }
          .btn-primary {
            background-color: #2563eb;
            color: white;
          }
          .btn-primary:hover {
            background-color: #1d4ed8;
          }
          .btn-secondary {
            background-color: #e5e7eb;
            color: #374151;
          }
          .btn-secondary:hover {
            background-color: #d1d5db;
          }
          .photo-container {
            background-color: #ffffff;
            width: 420px;
            padding: 25px;
            border-radius: 16px;
            box-shadow: 0 4px 20px rgba(0,0,0,0.08);
            border: 1px solid #e5e7eb;
            box-sizing: border-box;
            display: flex;
            flex-direction: column;
          }
          .photo-container h3 {
            margin: 0 0 4px 0;
            font-size: 14px;
            font-weight: 800;
            color: #111827;
          }
          .photo-info {
            font-size: 11px;
            color: #6b7280;
            margin: 0 0 15px 0;
            line-height: 1.4;
          }
          .photo-container img {
            width: 100%;
            border-radius: 12px;
            border: 1px solid #e5e7eb;
            object-fit: contain;
            max-height: 500px;
            background-color: #f9fafb;
          }
          .photo-container.empty {
            align-items: center;
            justify-content: center;
            text-align: center;
            color: #9ca3af;
            min-height: 200px;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <div style="display: flex; align-items: center; justify-content: center; gap: 8px; margin-bottom: 5px;">
              <svg style="width: 20px; height: 20px; fill: #047857;" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/></svg>
              <h2 class="sefaz-title">SEFAZ PE</h2>
            </div>
            <p class="sefaz-subtitle">Secretaria da Fazenda de Pernambuco</p>
            <div class="company-name">${establishmentName}</div>
            <div class="company-info">CNPJ: ${cnpjFormatted}</div>
            <div class="company-info">Avenida Republica Do Libano , 0 , Pina , Recife , PE</div>
            <div class="doc-title">Documento Auxiliar da Nota Fiscal de Consumidor Eletrônica</div>
          </div>

          <table class="items-table">
            <thead>
              <tr>
                <th style="width: 10%;">Cód</th>
                <th style="width: 50%;">Descrição</th>
                <th style="width: 10%; text-align: center;">Qtd</th>
                <th style="width: 15%; text-align: right;">Unit</th>
                <th style="width: 15%; text-align: right;">Total</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>689696</td>
                <td style="font-weight: 600;">Coxinha De Frango Un</td>
                <td style="text-align: center;">8</td>
                <td style="text-align: right;">R$ 2,19</td>
                <td style="text-align: right; font-weight: 700;">R$ 17,52</td>
              </tr>
            </tbody>
          </table>

          <div class="totals-section">
            <div class="total-row">
              <span>Qtd. total de itens</span>
              <span>1</span>
            </div>
            <div class="total-row">
              <span>Valor Total dos Itens</span>
              <span>R$ 17,52</span>
            </div>
            <div class="total-row highlight">
              <span>VALOR A PAGAR</span>
              <span>R$ ${t.amount.toFixed(2)}</span>
            </div>
            <div class="total-row" style="margin-top: 8px; font-weight: normal; color: #4b5563;">
              <span>Forma de Pagamento:</span>
              <span style="font-weight: 600; color: #111827;">${t.paymentMethod || 'Cartão de Débito'}</span>
            </div>
          </div>

          <div class="info-box">
            <strong>CHAVE DE ACESSO</strong>
            <span class="key-text">${accessKeyFormatted}</span>
            <p style="margin: 8px 0 0 0; text-align: center; font-size: 9px; color: #6b7280;">
              Consulta em: http://nfce.sefaz.pe.gov.br/nfce/consulta
            </p>
          </div>

          <div class="qr-section">
            <div class="qr-placeholder">
              <svg viewBox="0 0 100 100" style="width: 100%; height: 100%;">
                <rect x="0" y="0" width="100" height="100" fill="white"/>
                <rect x="10" y="10" width="25" height="25" fill="black"/>
                <rect x="15" y="15" width="15" height="15" fill="white"/>
                <rect x="18" y="18" width="9" height="9" fill="black"/>
                
                <rect x="65" y="10" width="25" height="25" fill="black"/>
                <rect x="70" y="15" width="15" height="15" fill="white"/>
                <rect x="73" y="18" width="9" height="9" fill="black"/>
                
                <rect x="10" y="65" width="25" height="25" fill="black"/>
                <rect x="15" y="70" width="15" height="15" fill="white"/>
                <rect x="18" y="73" width="9" height="9" fill="black"/>
                
                <rect x="40" y="10" width="5" height="15" fill="black"/>
                <rect x="48" y="15" width="10" height="5" fill="black"/>
                <rect x="40" y="25" width="15" height="10" fill="black"/>
                <rect x="10" y="40" width="15" height="5" fill="black"/>
                <rect x="20" y="48" width="5" height="12" fill="black"/>
                <rect x="40" y="40" width="20" height="20" fill="black"/>
                <rect x="45" y="45" width="10" height="10" fill="white"/>
                <rect x="65" y="40" width="10" height="5" fill="black"/>
                <rect x="80" y="40" width="10" height="15" fill="black"/>
                <rect x="65" y="50" width="10" height="10" fill="black"/>
                <rect x="40" y="65" width="5" height="15" fill="black"/>
                <rect x="50" y="75" width="15" height="5" fill="black"/>
                <rect x="65" y="65" width="25" height="5" fill="black"/>
                <rect x="75" y="75" width="15" height="15" fill="black"/>
                <rect x="40" y="90" width="25" height="5" fill="black"/>
                <rect x="10" y="90" width="15" height="5" fill="black"/>
              </svg>
            </div>
            <p style="font-size: 9px; color: #6b7280; margin: 4px 0;">Protocolo: 226260641151220 - Emissão: ${dateFormatted} ${t.time}</p>
          </div>

          <div class="buttons-container">
            <button class="btn btn-secondary" onclick="window.print()">Imprimir Nota</button>
            <button class="btn btn-primary" onclick="window.close()">Fechar Guia</button>
          </div>
        </div>

        ${photoSectionHtml}
      </body>
      </html>
    `;
    newWindow.document.write(htmlContent);
    newWindow.document.close();
  };

  // Submit manual Quick Add Form
  const handleAddTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDesc.trim() || !newAmount) return;

    const amountNum = Math.abs(parseFloat(newAmount));
    if (isNaN(amountNum)) return;

    const added: Transaction = {
      id: Date.now().toString(),
      description: newDesc,
      amount: amountNum,
      category: newCat,
      date: newDate || new Date().toISOString().split('T')[0],
      time: newTime || '12:00',
      status: 'Validada',
      type: newType,
      establishment: `${newDesc} S.A.`
    };

    const updated = [added, ...transactions];
    updateTransactionsList(updated);

    // Reset Form
    setNewDesc('');
    setNewAmount('');
    setIsQuickAddOpen(false);

    // Add a contextual notification
    setNotifications(prev => [
      `Lançamento de R$ ${amountNum.toFixed(2)} (${newDesc}) adicionado com sucesso.`,
      ...prev.slice(0, 4)
    ]);
  };

  // Delete transaction
  const handleDeleteTransaction = (id: string) => {
    if (confirm('Tem certeza de que deseja excluir esta transação / nota?')) {
      const filtered = transactions.filter(t => t.id !== id);
      updateTransactionsList(filtered);
      setNotifications(prev => ['Nota removida do painel Poket.', ...prev.slice(0, 4)]);
    }
  };

  // Google Sheets logging helper
  const logLoginToGoogleSheet = async (name: string, email: string) => {
    const timestampStr = new Date().toLocaleString('pt-BR');
    
    // Create new log entry
    const newLogEntry = {
      name,
      email,
      timestamp: timestampStr,
      status: 'Pendente'
    };
    
    // Save to local device logs list
    setRecentLogins(prev => {
      const updated = [newLogEntry, ...prev].slice(0, 50);
      localStorage.setItem('poket_recent_logins', JSON.stringify(updated));
      return updated;
    });

    const url = localStorage.getItem('poket_sheets_url') || '';
    if (!url) {
      console.log("No Google Sheets URL configured for login tracking.");
      return;
    }

    try {
      const payload = {
        name,
        email,
        timestamp: timestampStr,
        userAgent: navigator.userAgent,
        action: 'Login no Poket App (Painel Iniciado do Zero)'
      };
      
      await fetch(url, {
        method: 'POST',
        mode: 'no-cors',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });
      
      // Update log entry status to Enviado
      setRecentLogins(prev => {
        const updated = prev.map(l => 
          l.timestamp === timestampStr ? { ...l, status: 'Enviado' } : l
        );
        localStorage.setItem('poket_recent_logins', JSON.stringify(updated));
        return updated;
      });
    } catch (err) {
      console.error("Error sending log to Google Sheets:", err);
      setRecentLogins(prev => {
        const updated = prev.map(l => 
          l.timestamp === timestampStr ? { ...l, status: 'Falhou' } : l
        );
        localStorage.setItem('poket_recent_logins', JSON.stringify(updated));
        return updated;
      });
    }
  };

  // Login flow logic
  const handleLogin = (name: string, email: string, avatarUrl?: string) => {
    if (!name.trim() || !email.trim()) return;
    setUserName(name);
    setUserEmail(email);
    setIsLoggedIn(true);
    const finalAvatar = avatarUrl || `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(name)}`;
    setUserProfilePic(finalAvatar);
    localStorage.setItem('poket_is_logged_in', 'true');
    localStorage.setItem('poket_username', name);
    localStorage.setItem('poket_useremail', email);
    localStorage.setItem('poket_userprofilepic', finalAvatar);
    
    // Each new user who logs in gets a clean, zeroed-out dashboard to scan NFC-e
    setTransactions([]);
    localStorage.setItem('poket_transactions', JSON.stringify([]));
    setNfcDiscountPercent(0);
    
    setNotifications(prev => [
      `Bem-vindo(a), ${name}! Seu painel do Poket iniciou do zero. Escaneie um QR Code de NFC-e para calcular seus descontos!`,
      ...prev.slice(0, 4)
    ]);

    // Send tracking log to Google Sheets
    logLoginToGoogleSheet(name, email);
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setUserEmail('');
    setLoginName('');
    setLoginEmail('');
    setTransactions([]);
    setNfcDiscountPercent(0);
    localStorage.removeItem('poket_is_logged_in');
    localStorage.removeItem('poket_username');
    localStorage.removeItem('poket_useremail');
    localStorage.removeItem('poket_userprofilepic');
    localStorage.removeItem('poket_transactions');
  };

  const handleGoogleMockLogin = () => {
    let nameToUse = loginName.trim();
    let emailToUse = loginEmail.trim();

    if (!nameToUse) {
      const promptName = prompt("Para simular o Login com Google no MVP, por favor digite seu Nome:");
      if (promptName === null) return; // User cancelled
      nameToUse = promptName.trim() || "Testador Convidado";
      const sanitizedEmail = nameToUse.toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "") // remove accents
        .replace(/\s+/g, '.');
      emailToUse = `${sanitizedEmail}@gmail.com`;
    }

    setGoogleLoggingIn(true);
    // Simulate real Oauth delay
    setTimeout(() => {
      setGoogleLoggingIn(false);
      const googleAvatar = `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(nameToUse)}`;
      handleLogin(nameToUse, emailToUse, googleAvatar);
    }, 1200);
  };
  const handleResetData = () => {
    if (confirm('Deseja redefinir os dados para o estado inicial? Isso limpará suas transações personalizadas.')) {
      localStorage.removeItem('poket_transactions');
      const seeds: Transaction[] = [
        { id: '1', description: 'Supermercado BH', amount: 342.10, category: 'Alimentação', date: '2026-07-15', time: '10:45', status: 'Validada', type: 'despesa', establishment: 'Supermercado BH Ltda' },
        { id: '2', description: 'Posto Shell', amount: 215.00, category: 'Transporte', date: '2026-07-14', time: '18:20', status: 'Validada', type: 'despesa', establishment: 'Auto Posto Shell' },
        { id: '3', description: 'Droga Raia', amount: 87.45, category: 'Saúde', date: '2026-07-13', time: '09:12', status: 'Pendente', type: 'despesa', establishment: 'Droga Raia S.A.' },
        { id: '4', description: 'Fogo de Chão', amount: 580.00, category: 'Alimentação', date: '2026-07-12', time: '20:30', status: 'Validada', type: 'despesa', establishment: 'Churrascaria Fogo de Chão' },
        { id: '5', description: 'Mensalidade AWS Cloud', amount: 124.90, category: 'Software SaaS', date: '2026-07-10', time: '03:15', status: 'Validada', type: 'despesa', establishment: 'Amazon Web Services' },
        { id: '6', description: 'Reembolso de Viagem', amount: 650.00, category: 'Outros', date: '2026-07-08', time: '11:40', status: 'Validada', type: 'receita', establishment: 'Itnsify SA' }
      ];
      updateTransactionsList(seeds);
      setNfcDiscountPercent(15);
      setUserName('Lucas Silva');
      setUserProfilePic('https://lh3.googleusercontent.com/aida-public/AB6AXuA3v5BzfBkX0vCFkGjMCLi44oqwq4IBNndQBJ00p2tD3BIVcae4QJ5-ZnRllDsFvY2gqExeMTnG61a0RUVFMuMXJrgFZxAm7sJQGZLOhJ0mbsXzqrISA9UD9vRTiuak4bYB64EhgsAfwtGmsb-y01X_btS1mHiOT_1gvkA7MT6PXwvMa9BjTnbmqqaHNxaZCromK7c4FScAFQwQs_PHo8zoo_nKafazmMtEBqSZTdUbb-XNfvU1zOB-');
    }
  };

  // Calculations for dashboard
  const totalReceitas = transactions
    .filter(t => t.type === 'receita')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalDespesas = transactions
    .filter(t => t.type === 'despesa')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalNfceDespesas = transactions
    .filter(t => t.type === 'despesa' && t.category !== 'Software SaaS') // SaaS are usually online/direct, NFC-e are physical retail
    .reduce((sum, t) => sum + t.amount, 0);

  // Grouping by categories for Donut Chart
  const categoryTotals = transactions
    .filter(t => t.type === 'despesa')
    .reduce((acc, t) => {
      acc[t.category] = (acc[t.category] || 0) + t.amount;
      return acc;
    }, {} as Record<string, number>);

  const totalExpensesForPie = transactions
    .filter(t => t.type === 'despesa')
    .reduce((sum, t) => sum + t.amount, 0);

  // Dynamic colors and icons for categories
  const CATEGORIES_META = {
    'Alimentação': { color: '#1649e6', bgClass: 'bg-[#1649e6]', textClass: 'text-[#1649e6]', icon: Utensils, border: 'border-[#1649e6]' },
    'Transporte': { color: '#fbbf24', bgClass: 'bg-[#fbbf24]', textClass: 'text-[#fbbf24]', icon: Car, border: 'border-[#fbbf24]' },
    'Saúde': { color: '#10b981', bgClass: 'bg-[#10b981]', textClass: 'text-[#10b981]', icon: HeartPulse, border: 'border-[#10b981]' },
    'Software SaaS': { color: '#8b5cf6', bgClass: 'bg-[#8b5cf6]', textClass: 'text-[#8b5cf6]', icon: Layers, border: 'border-[#8b5cf6]' },
    'Impostos': { color: '#ef4444', bgClass: 'bg-[#ef4444]', textClass: 'text-[#ef4444]', icon: Building, border: 'border-[#ef4444]' },
    'Lazer': { color: '#ec4899', bgClass: 'bg-[#ec4899]', textClass: 'text-[#ec4899]', icon: Flame, border: 'border-[#ec4899]' },
    'Outros': { color: '#6b7280', bgClass: 'bg-[#6b7280]', textClass: 'text-[#6b7280]', icon: Tag, border: 'border-[#6b7280]' }
  };

  // IPTU simulator dynamic savings calculations
  const calculateIptuSavings = () => {
    let combinedDiscount = 0;
    if (cotaUnicaDiscount > 0) combinedDiscount += cotaUnicaDiscount;
    if (iptuVerdeDiscount) combinedDiscount += 5; // Sustain bonus
    if (revisaoCadastralDiscount) combinedDiscount += 10; // Corrections
    combinedDiscount += Math.round(nfcDiscountPercent); // NFC-e generated discount

    // Limit maximum legal IPTU discount in standard city plans (usually 30% max limit is simulated)
    const discountPercent = Math.min(combinedDiscount, 30);
    const savedAmount = rawIptu * (discountPercent / 100);
    const optimizedValue = rawIptu - savedAmount;

    return {
      discountPercent,
      savedAmount,
      optimizedValue
    };
  };

  const iptuResult = calculateIptuSavings();

  // Drag and drop simulator
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      // Simulate file parse
      handleSimulatedScan();
    }
  };

  // Filter transactions
  const filteredTransactions = transactions.filter(t => {
    const matchesCategory = selectedCategoryFilter === 'Todos' || t.category === selectedCategoryFilter;
    const matchesSearch = t.description.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          t.establishment.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          t.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  if (!isLoggedIn) {
    return (
      <div id="login-screen" className="min-h-screen bg-[#0b0f19] text-slate-100 flex items-center justify-center font-sans p-4 relative overflow-hidden">
        {/* Ambient lighting spots in the background */}
        <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-blue-500/10 blur-[120px] pointer-events-none"></div>
        <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-emerald-500/5 blur-[120px] pointer-events-none"></div>
        
        <div className="max-w-md w-full bg-[#111827]/90 backdrop-blur-xl border border-slate-800 rounded-3xl p-8 shadow-2xl relative z-10 animate-fade-in space-y-8">
          
          {/* Logo / Brand Header */}
          <div className="text-center space-y-3">
            <div className="inline-flex w-12 h-12 rounded-2xl bg-blue-600 items-center justify-center text-white shadow-lg shadow-blue-500/20 mb-1">
              <span className="font-extrabold text-2xl tracking-wider">P</span>
            </div>
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
                <span className="text-blue-500 font-bold">Poket</span>
              </h2>
            </div>
          </div>

          {/* Login Form */}
          <form 
            onSubmit={(e) => {
              e.preventDefault();
              if (loginName.trim() && loginEmail.trim()) {
                handleLogin(loginName, loginEmail);
              }
            }}
            className="space-y-4"
          >
            {/* Input Name */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Nome Completo</label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input 
                  type="text"
                  required
                  placeholder="Seu nome ou apelido"
                  value={loginName}
                  onChange={(e) => setLoginName(e.target.value)}
                  className="w-full bg-slate-900/60 border border-slate-800 rounded-2xl pl-11 pr-4 py-3 text-xs text-slate-200 font-medium focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
                />
              </div>
            </div>

            {/* Input Email */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">E-mail de Validação</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input 
                  type="email"
                  required
                  placeholder="seu@email.com"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  className="w-full bg-slate-900/60 border border-slate-800 rounded-2xl pl-11 pr-4 py-3 text-xs text-slate-200 font-medium focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
                />
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs py-3.5 rounded-2xl transition-all shadow-lg shadow-blue-500/10 hover:shadow-blue-500/20 active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer mt-2"
            >
              Login
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Divider */}
          <div className="relative flex py-1 items-center">
            <div className="flex-grow border-t border-slate-800/80"></div>
            <span className="flex-shrink mx-4 text-[10px] font-bold uppercase tracking-wider text-slate-500">ou</span>
            <div className="flex-grow border-t border-slate-800/80"></div>
          </div>

          {/* Google Quick Login Button */}
          <div className="space-y-3">
            <button
              onClick={handleGoogleMockLogin}
              disabled={googleLoggingIn}
              className="w-full bg-slate-900 border border-slate-800 hover:bg-slate-800/60 text-slate-200 font-bold text-xs py-3.5 rounded-2xl transition-all flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-50"
            >
              {googleLoggingIn ? (
                <div className="w-4 h-4 border-2 border-slate-300 border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <svg className="w-4 h-4" viewBox="0 0 24 24" width="16" height="16">
                  <path fill="#EA4335" d="M12 5.04c1.61 0 3.09.55 4.22 1.63l3.15-3.15C17.43 1.74 14.88 1 12 1 7.35 1 3.42 3.65 1.5 7.5l3.86 3C6.31 7.55 8.94 5.04 12 5.04z" />
                  <path fill="#4285F4" d="M23.49 12.27c0-.81-.07-1.59-.2-2.35H12v4.45h6.44c-.28 1.47-1.11 2.71-2.36 3.55l3.66 2.84c2.14-1.97 3.39-4.88 3.39-8.49z" />
                  <path fill="#FBBC05" d="M5.36 14.5c-.24-.72-.38-1.49-.38-2.3s.14-1.58.38-2.3L1.5 6.9C.54 8.82 0 10.97 0 13.2c0 2.23.54 4.38 1.5 6.3l3.86-3z" />
                  <path fill="#34A853" d="M12 23c3.24 0 5.97-1.07 7.96-2.91l-3.66-2.84c-1.01.68-2.31 1.09-3.8 1.09-3.06 0-5.69-2.51-6.64-5.46L1.5 16.3C3.42 20.15 7.35 23 12 23z" />
                </svg>
              )}
              {googleLoggingIn ? "Autenticando..." : "Login Automático com Google"}
            </button>

            <div className="text-center">
              <span className="text-[10px] text-slate-500 font-medium">
                Sua validação é muito importante para nós!
              </span>
            </div>
          </div>

        </div>
      </div>
    );
  }

  return (
    <div id="poket-app" className="min-h-screen bg-[#f8f9fb] text-slate-800 flex flex-col md:flex-row font-sans selection:bg-blue-500 selection:text-white">
      
      {/* ----------------- SIDEBAR DESKTOP ----------------- */}
      <aside className="hidden md:flex flex-col w-64 bg-white border-r border-[#eceef0] py-8 px-6 h-screen fixed left-0 top-0 z-50">
        <div className="mb-8 px-2">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20">
              <span className="font-extrabold text-lg tracking-wider">P</span>
            </div>
            <div>
              <h1 className="font-bold text-xl text-[#181c24] tracking-tight">Poket</h1>
              <p className="text-xs text-[#45474b] opacity-80 font-medium">Gestão de NFC-e</p>
            </div>
          </div>
        </div>

        {/* Sidebar Nav links */}
        <nav className="flex-1 space-y-1">
          <button 
            onClick={() => setActiveTab('dashboard')} 
            className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl font-bold text-sm transition-all duration-200 ${
              activeTab === 'dashboard' 
                ? 'bg-[#eceef0] text-blue-600' 
                : 'text-[#45474b] hover:bg-[#f2f4f6] hover:text-[#181c24]'
            }`}
          >
            <Home className="w-5 h-5" />
            <span>Painel</span>
          </button>

          <button 
            onClick={() => setActiveTab('transactions')} 
            className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl font-bold text-sm transition-all duration-200 ${
              activeTab === 'transactions' 
                ? 'bg-[#eceef0] text-blue-600' 
                : 'text-[#45474b] hover:bg-[#f2f4f6] hover:text-[#181c24]'
            }`}
          >
            <FileText className="w-5 h-5" />
            <span>Minhas Notas</span>
          </button>

          <button 
            onClick={() => setActiveTab('reports')} 
            className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl font-bold text-sm transition-all duration-200 ${
              activeTab === 'reports' 
                ? 'bg-[#eceef0] text-blue-600' 
                : 'text-[#45474b] hover:bg-[#f2f4f6] hover:text-[#181c24]'
            }`}
          >
            <Calculator className="w-5 h-5" />
            <span>Economia & IPTU</span>
          </button>

          <button 
            onClick={() => setActiveTab('settings')} 
            className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl font-bold text-sm transition-all duration-200 ${
              activeTab === 'settings' 
                ? 'bg-[#eceef0] text-blue-600' 
                : 'text-[#45474b] hover:bg-[#f2f4f6] hover:text-[#181c24]'
            }`}
          >
            <Settings className="w-5 h-5" />
            <span>Configurações</span>
          </button>
        </nav>

        {/* Quick scanner action in sidebar */}
        <div className="mt-auto">
          <button 
            onClick={() => setIsScannerOpen(true)}
            className="w-full flex items-center justify-center gap-2.5 bg-blue-600 text-white py-3.5 px-4 rounded-xl font-extrabold text-sm hover:opacity-90 active:scale-95 transition-all shadow-lg shadow-blue-500/10 cursor-pointer"
          >
            <Camera className="w-4.5 h-4.5" />
            Ler QR Code
          </button>
        </div>
      </aside>

      {/* ----------------- TOP NAVBAR HEADER ----------------- */}
      <header className="fixed top-0 right-0 left-0 md:left-64 h-20 bg-[#f8f9fb]/80 backdrop-blur-md flex items-center justify-between px-6 md:px-10 z-40 border-b border-[#eceef0]">
        
        {/* Brand logo shown on mobile only */}
        <div className="flex items-center gap-2 md:hidden">
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white">
            <span className="font-black text-sm">P</span>
          </div>
          <h1 className="font-bold text-base text-[#181c24]">Poket</h1>
        </div>

        {/* Top bar search container */}
        <div className="hidden sm:flex items-center flex-1 max-w-md">
          <div className="relative w-full">
            <Search className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#45474b]/60" />
            <input 
              type="text" 
              placeholder="Buscar notas ou estabelecimentos..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#f2f4f6] border-none rounded-xl pl-11 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-[#191c1e]"
            />
          </div>
        </div>

        {/* Top bar Right elements */}
        <div className="flex items-center gap-4 ml-auto">
          
          {/* Notification hub */}
          <div className="relative">
            <button 
              onClick={() => setShowNotificationPopup(!showNotificationPopup)}
              className="relative p-2 rounded-full hover:bg-[#eceef0] transition-colors"
            >
              <Bell className="w-5.5 h-5.5 text-[#191c1e]" />
              {notifications.length > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-600 rounded-full"></span>
              )}
            </button>

            {showNotificationPopup && (
              <div className="absolute right-0 mt-3.5 w-80 bg-white border border-[#eceef0] rounded-2xl p-4 shadow-xl z-50 animate-fade-in text-slate-800">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100 mb-2.5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#45474b] flex items-center gap-1.5">
                    <Bell className="w-3.5 h-3.5 text-blue-600" /> Alertas Recentes
                  </h3>
                  <button 
                    onClick={() => setNotifications([])}
                    className="text-[10px] text-blue-600 hover:text-red-500 font-bold transition-colors"
                  >
                    Limpar tudo
                  </button>
                </div>
                <div className="space-y-2.5 max-h-60 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <p className="text-xs text-[#45474b]/60 py-4 text-center">Nenhum aviso no momento.</p>
                  ) : (
                    notifications.map((n, i) => (
                      <div key={i} className="p-2.5 bg-[#f8f9fb] rounded-xl border border-[#eceef0] text-xs text-slate-700 leading-relaxed">
                        {n}
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* User profile dropdown simulator */}
          <div 
            onClick={() => setActiveTab('settings')}
            className="flex items-center gap-3 cursor-pointer hover:opacity-85 transition-opacity"
          >
            <div className="text-right hidden sm:block">
              <p className="text-sm font-bold text-[#181c24] leading-tight">{userName}</p>
              <p className="text-[11px] text-[#45474b] font-medium">Conta Premium</p>
            </div>
            <img 
              className="w-10 h-10 rounded-full border-2 border-[#eceef0] object-cover bg-slate-200" 
              alt="Avatar do Usuário" 
              src={userProfilePic}
              onError={() => {
                // Fallback avatar if external image fails
                setUserProfilePic('https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200');
              }}
            />
          </div>

        </div>
      </header>

      {/* ----------------- CORE MAIN WRAPPER ----------------- */}
      <main className="flex-1 md:ml-64 mt-20 p-4 md:p-8 pb-24 md:pb-8">

        {/* ----------------- TAB: DASHBOARD ----------------- */}
        {activeTab === 'dashboard' && (
          <div id="tab-dashboard" className="space-y-8 animate-fade-in">
            
            <div className="grid grid-cols-12 gap-6 md:gap-8">
              
              {/* Left Side: Balance & Bento Grid items */}
              <div className="col-span-12 lg:col-span-8 space-y-6 md:space-y-8">
                
                {/* 1. Cards de Resumo Financeiro / Main balance card */}
                <section className="bg-blue-600 p-6 md:p-8 rounded-[24px] text-white flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative overflow-hidden shadow-xl shadow-blue-500/10">
                  {/* Premium ambient light flare */}
                  <div className="absolute top-0 right-0 w-80 h-80 bg-white/10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none"></div>
                  
                  <div>
                    <p className="text-xs md:text-sm font-medium opacity-80 mb-1">Total de Gastos (NFC-e)</p>
                    <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight font-mono">
                      R$ {totalNfceDespesas.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </h2>
                    
                    <div className="flex flex-wrap items-center gap-2 mt-4">
                      {totalNfceDespesas > 0 ? (
                        <>
                          <span className="bg-white/15 text-white px-2.5 py-1 rounded-full text-xs font-bold flex items-center gap-1">
                            <TrendingUp className="w-3.5 h-3.5" />
                            Ativo
                          </span>
                          <span className="text-xs opacity-75">
                            +{transactions.length} notas fiscais validadas no app
                          </span>
                        </>
                      ) : (
                        <>
                          <span className="bg-white/15 text-white px-2.5 py-1 rounded-full text-xs font-bold flex items-center gap-1">
                            Aguardando
                          </span>
                          <span className="text-xs opacity-75">
                            Nenhum cupom fiscal escaneado ainda. Comece escaneando acima ou no menu inferior!
                          </span>
                        </>
                      )}
                    </div>
                  </div>


                </section>

                {/* 3. Bento Grid - Donut Chart & Promotion */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  {/* Chart Card */}
                  <div className="bg-white p-6 md:p-8 rounded-[24px] border border-[#eceef0] flex flex-col items-center">
                    <div className="w-full flex items-center justify-between mb-6">
                      <h3 className="font-bold text-lg text-[#181c24] flex items-center gap-2">
                        <BarChart3 className="w-5 h-5 text-blue-600" />
                        Visão Geral de Gastos
                      </h3>
                      <span className="text-[10px] uppercase font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded">Mês Atual</span>
                    </div>

                    {totalExpensesForPie === 0 ? (
                      <div className="flex-1 flex flex-col items-center justify-center py-10 text-[#45474b]/60">
                        <Info className="w-8 h-8 text-[#45474b]/40 mb-2" />
                        Nenhuma NFC-e registrada para gerar gráfico.
                      </div>
                    ) : (
                      <>
                        {/* Interactive custom visual SVG donut chart */}
                        <div className="relative w-40 h-40 flex items-center justify-center">
                          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                            {/* Base circle */}
                            <circle cx="50" cy="50" fill="transparent" r="40" stroke="#f1f5f9" strokeWidth="12"></circle>
                            
                            {/* Dynamic segments based on categories loaded in state */}
                            {(() => {
                              let accumulatedPercent = 0;
                              return (Object.entries(categoryTotals) as [string, number][]).map(([cat, amount], idx) => {
                                const percentage = (amount / totalExpensesForPie) * 100;
                                const radius = 40;
                                const circumference = 2 * Math.PI * radius;
                                const strokeDasharray = `${(percentage / 100) * circumference} ${circumference}`;
                                const strokeDashoffset = circumference - (accumulatedPercent / 100) * circumference;
                                accumulatedPercent += percentage;

                                const meta = CATEGORIES_META[cat as keyof typeof CATEGORIES_META] || CATEGORIES_META['Outros'];
                                return (
                                  <circle
                                    key={cat}
                                    cx="50"
                                    cy="50"
                                    fill="transparent"
                                    r="40"
                                    stroke={meta.color}
                                    strokeWidth="12"
                                    strokeDasharray={strokeDasharray}
                                    strokeDashoffset={strokeDashoffset}
                                    strokeLinecap="round"
                                    className="transition-all duration-500 cursor-pointer hover:stroke-[14px]"
                                    title={`${cat}: ${percentage.toFixed(1)}%`}
                                  />
                                );
                              });
                            })()}
                          </svg>
                          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                            <span className="text-2xl font-black text-[#181c24] font-mono">
                              {Object.keys(categoryTotals).length > 0 
                                ? `${Math.round((categoryTotals['Alimentação'] || 0) / totalExpensesForPie * 100)}%`
                                : '0%'
                              }
                            </span>
                            <span className="text-[9px] text-[#45474b] uppercase font-bold tracking-wider">Alimentação</span>
                          </div>
                        </div>

                        {/* Chart legend mapping to state dynamic items */}
                        <div className="w-full mt-6 space-y-2 max-h-[140px] overflow-y-auto pr-1">
                          {(Object.entries(categoryTotals) as [string, number][]).map(([cat, amount]) => {
                            const percentage = (amount / totalExpensesForPie) * 100;
                            const meta = CATEGORIES_META[cat as keyof typeof CATEGORIES_META] || CATEGORIES_META['Outros'];
                            return (
                              <div key={cat} className="flex items-center justify-between text-xs py-1">
                                <div className="flex items-center gap-2">
                                  <div className={`w-3 h-3 rounded-full ${meta.bgClass}`}></div>
                                  <span className="font-semibold text-slate-600">{cat}</span>
                                </div>
                                <div className="flex items-center gap-3">
                                  <span className="text-slate-400 font-medium font-mono">R$ {amount.toFixed(0)}</span>
                                  <span className="font-bold text-[#181c24] w-8 text-right font-mono">{Math.round(percentage)}%</span>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </>
                    )}
                  </div>

                  {/* 4. Side Bento items (Promotion & mini insights) */}
                  <div className="flex flex-col gap-6">
                    
                    {/* Promo card: Economia no IPTU */}
                    <div className="p-6 md:p-8 rounded-[24px] flex-1 flex flex-col justify-between bg-[#f2f4f6] border border-[#eceef0] relative overflow-hidden group">
                      <div className="absolute -right-6 -bottom-6 w-24 h-24 bg-blue-600/5 rounded-full blur-xl pointer-events-none transition-all group-hover:scale-150"></div>
                      
                      <div>
                        <span className="text-[10px] font-bold tracking-wider text-blue-600 uppercase flex items-center gap-1.5 mb-1">
                          <Building className="w-3.5 h-3.5" />
                          Desconto Predial
                        </span>
                        <h3 className="font-bold text-lg text-[#181c24] mb-2 leading-snug">Economize no seu IPTU</h3>
                        <p className="text-xs text-[#45474b] opacity-85 leading-relaxed">
                          Suas notas fiscais (NFC-e) registradas podem gerar até <strong className="text-blue-600">30% de desconto</strong> no imposto predial do próximo ano.
                        </p>
                      </div>

                      <button 
                        onClick={() => setActiveTab('reports')}
                        className="mt-6 w-fit px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-1.5 hover:bg-[#181c24] hover:text-white transition-all bg-[#181c24] text-white cursor-pointer"
                      >
                        Analisar agora
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Mini Insights */}
                    <div className="bg-white p-6 rounded-[24px] border border-[#eceef0]">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="p-2 bg-blue-50 text-blue-600 rounded-xl">
                          <Sparkles className="w-5 h-5 text-blue-600" />
                        </div>
                        <h4 className="font-bold text-sm text-[#181c24]">Insight de Gastos</h4>
                      </div>
                      <p className="text-xs text-[#45474b] leading-relaxed">
                        {transactions.length > 0 ? (
                          <>Excelente! Você gastou <strong className="text-emerald-600">15% menos</strong> em farmácia e saúde esta semana em comparação com a média do mês passado.</>
                        ) : (
                          <>Nenhum insight disponível ainda. Escaneie cupons fiscais (NFC-e) para que o sistema possa mapear suas despesas e simular o desconto real!</>
                        )}
                      </p>
                    </div>

                  </div>

                </div>

              </div>

              {/* Right Column: Recent Activity (5) */}
              <div className="col-span-12 lg:col-span-4 space-y-6 md:space-y-8">
                
                {/* 5. Feed de Transações Recentes */}
                <section className="bg-white p-6 md:p-8 rounded-[24px] border border-[#eceef0] flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="font-bold text-lg text-[#181c24]">Notas Recentes</h3>
                      <button 
                        onClick={() => setActiveTab('transactions')}
                        className="text-blue-600 font-bold text-xs hover:underline cursor-pointer"
                      >
                        Ver todas
                      </button>
                    </div>

                    <div className="space-y-3">
                      {transactions.length === 0 ? (
                        <p className="text-xs text-slate-400 py-6 text-center">Nenhuma nota cadastrada.</p>
                      ) : (
                        transactions.slice(0, 4).map((t) => {
                          const meta = CATEGORIES_META[t.category as keyof typeof CATEGORIES_META] || CATEGORIES_META['Outros'];
                          const IconComponent = meta.icon;
                          return (
                            <div 
                              key={t.id} 
                              onClick={() => {
                                setSelectedTransactionForDetails(t);
                                setActiveDetailTab('digital');
                              }}
                              className="flex items-center justify-between p-3 rounded-2xl hover:bg-[#f2f4f6] transition-all group relative border border-transparent hover:border-[#eceef0] cursor-pointer"
                            >
                              <div className="flex items-center gap-3.5 min-w-0">
                                <div className="w-10 h-10 bg-[#f2f4f6] rounded-xl flex items-center justify-center text-[#181c24] group-hover:bg-white transition-colors shrink-0">
                                  <IconComponent className="w-5 h-5 text-slate-700" />
                                </div>
                                <div className="min-w-0">
                                  <p className="font-bold text-xs text-[#181c24] truncate">{t.description}</p>
                                  <p className="text-[10px] text-[#45474b] opacity-80 mt-0.5">
                                    {t.time} • {t.category}
                                  </p>
                                </div>
                              </div>

                              <div className="text-right flex flex-col items-end gap-1">
                                <p className="font-bold text-xs text-[#181c24] font-mono">
                                  {t.type === 'receita' ? '+' : '-'} R$ {t.amount.toFixed(2)}
                                </p>
                                <span className={`text-[8px] px-1.5 py-0.5 rounded font-extrabold uppercase tracking-wide ${
                                  t.status === 'Validada' ? 'bg-emerald-50 text-emerald-600 border border-emerald-200' : 'bg-amber-50 text-amber-600 border border-amber-200'
                                }`}>
                                  {t.status}
                                </span>
                              </div>

                              {/* quick remove button */}
                              <button 
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDeleteTransaction(t.id);
                                }}
                                className="absolute -left-2 -top-1 bg-red-100 hover:bg-red-200 text-red-600 p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow"
                                title="Excluir nota"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>

                  {/* Summary Small progress goal card */}
                  <div className="mt-8 p-4 bg-blue-50 rounded-2xl border border-blue-100 flex items-center justify-between">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-10 h-10 bg-blue-600 text-white rounded-full flex items-center justify-center shrink-0 shadow-md shadow-blue-500/10">
                        <TrendingUp className="w-5 h-5 text-white" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-bold text-xs text-blue-900 leading-none">Meta de Economia</p>
                        {/* Progress Bar */}
                        <div className="w-28 sm:w-36 h-2 bg-blue-100 rounded-full mt-2.5 overflow-hidden">
                          <div className="w-3/4 h-full bg-blue-600 rounded-full"></div>
                        </div>
                      </div>
                    </div>
                    <span className="text-xs font-black text-blue-600 font-mono">75%</span>
                  </div>

                </section>

              </div>

            </div>

            {/* Quick Add floating action for easy access */}
            <div className="flex justify-end pt-4">
              <button 
                id="floating-add-btn"
                onClick={() => setIsQuickAddOpen(true)}
                className="flex items-center gap-2 bg-[#181c24] text-white px-6 py-3.5 rounded-full font-bold text-sm hover:opacity-90 active:scale-95 shadow-xl transition-all hover:-translate-y-0.5 cursor-pointer"
              >
                <Plus className="w-5 h-5 text-emerald-400" />
                Registrar Lançamento
              </button>
            </div>

          </div>
        )}

        {/* ----------------- TAB: TRANSAÇÕES (MINHAS NOTAS) ----------------- */}
        {activeTab === 'transactions' && (
          <div id="tab-transactions" className="space-y-6 animate-fade-in">
            <div className="bg-white p-6 md:p-8 rounded-[24px] border border-[#eceef0]">
              
              {/* Filter bar and head info */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                <div>
                  <h3 className="text-xl font-bold text-[#181c24] flex items-center gap-2">
                    <FileText className="w-5.5 h-5.5 text-blue-600" />
                    Gerenciador de Notas Fiscais (NFC-e)
                  </h3>
                  <p className="text-xs text-[#45474b] mt-1">
                    Visualize, filtre e pesquise suas transações e cupons fiscais
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {/* Search filter input */}
                  <div className="relative w-full sm:w-60">
                    <Search className="w-4.5 h-4.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input 
                      type="text" 
                      placeholder="Filtrar notas..." 
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full bg-[#f2f4f6] border-none rounded-xl pl-9 pr-4 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500/20 text-[#191c1e]"
                    />
                  </div>

                  <button 
                    onClick={() => setIsQuickAddOpen(true)}
                    className="bg-blue-600 text-white text-xs font-bold px-4 py-2 rounded-xl flex items-center gap-1 hover:opacity-90 transition-opacity cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    Novo Lançamento
                  </button>
                </div>
              </div>

              {/* Category selector pills */}
              <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-6 border-b border-[#eceef0]">
                {['Todos', ...Object.keys(CATEGORIES_META)].map((cat) => {
                  const isActive = selectedCategoryFilter === cat;
                  return (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategoryFilter(cat)}
                      className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                        isActive 
                          ? 'bg-blue-600 text-white shadow-sm' 
                          : 'bg-[#f2f4f6] text-[#45474b] hover:bg-[#eceef0]'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>

              {/* Transactions list table format */}
              {filteredTransactions.length === 0 ? (
                <div className="text-center py-16 border-2 border-dashed border-[#eceef0] rounded-2xl">
                  <Tag className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                  <p className="text-sm font-bold text-[#181c24]">Nenhuma nota encontrada</p>
                  <p className="text-xs text-[#45474b] mt-1">Mude os filtros de categoria ou faça uma nova busca.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[#eceef0] text-slate-400 text-[10px] uppercase font-bold tracking-wider">
                        <th className="pb-3 font-semibold">Estabelecimento & Lançamento</th>
                        <th className="pb-3 font-semibold">Categoria</th>
                        <th className="pb-3 font-semibold">Data & Hora</th>
                        <th className="pb-3 font-semibold">Status Fiscal</th>
                        <th className="pb-3 font-semibold text-right">Valor</th>
                        <th className="pb-3 text-center">Ações</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#eceef0]/60">
                      {filteredTransactions.map((t) => {
                        const meta = CATEGORIES_META[t.category as keyof typeof CATEGORIES_META] || CATEGORIES_META['Outros'];
                        const IconComponent = meta.icon;
                        return (
                          <tr 
                            key={t.id} 
                            onClick={() => {
                              setSelectedTransactionForDetails(t);
                              setActiveDetailTab('digital');
                            }}
                            className="hover:bg-slate-50 transition-colors group cursor-pointer"
                          >
                            <td className="py-3.5 pr-2">
                              <div className="flex items-center gap-3">
                                <div className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center text-slate-700 shrink-0">
                                  <IconComponent className="w-4.5 h-4.5" />
                                </div>
                                <div className="min-w-0">
                                  <span className="font-bold text-xs text-[#181c24] block truncate">{t.description}</span>
                                  <span className="text-[10px] text-slate-400 block truncate">{t.establishment}</span>
                                </div>
                              </div>
                            </td>
                            <td className="py-3.5 pr-2">
                              <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${meta.bgClass} text-white`}>
                                {t.category}
                              </span>
                            </td>
                            <td className="py-3.5 pr-2">
                              <div className="text-xs">
                                <span className="font-medium text-slate-700">{t.date.split('-').reverse().join('/')}</span>
                                <span className="text-[10px] text-slate-400 block mt-0.5">{t.time}</span>
                              </div>
                            </td>
                            <td className="py-3.5 pr-2">
                              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider ${
                                t.status === 'Validada' 
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                                  : 'bg-amber-50 text-amber-700 border border-amber-200'
                              }`}>
                                {t.status === 'Validada' ? 'NFC-e Ativa' : 'Pendente'}
                              </span>
                            </td>
                            <td className="py-3.5 pr-2 text-right">
                              <span className={`font-bold text-xs font-mono ${t.type === 'receita' ? 'text-emerald-600' : 'text-[#181c24]'}`}>
                                {t.type === 'receita' ? '+' : '-'} R$ {t.amount.toFixed(2)}
                              </span>
                            </td>
                            <td className="py-3.5 text-center">
                              <div className="flex items-center justify-center gap-1">
                                <button 
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedTransactionForDetails(t);
                                    setActiveDetailTab('digital');
                                  }}
                                  className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                                  title="Visualizar Cupom e NFC-e"
                                >
                                  <Eye className="w-4 h-4" />
                                </button>
                                <button 
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleDeleteTransaction(t.id);
                                  }}
                                  className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                                  title="Excluir nota"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}

            </div>
          </div>
        )}

        {/* ----------------- TAB: REPORTS / IPTU ACCUMULATED SAVINGS ----------------- */}
        {activeTab === 'reports' && (
          <div id="tab-reports" className="space-y-6 animate-fade-in">
            
            {/* Simulation card banner */}
            <div className="bg-white p-6 md:p-8 rounded-[24px] border border-[#eceef0]">
              
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-8 pb-6 border-b border-slate-100">
                <div>
                  <h3 className="text-xl font-bold text-[#181c24] flex items-center gap-2">
                    <Calculator className="w-6 h-6 text-blue-600" />
                    Simulação de Retorno e Créditos no IPTU
                  </h3>
                  <p className="text-xs text-[#45474b] mt-1">
                    Entenda como suas despesas físicas e notas fiscais com CPF ajudam você a abater o imposto predial municipal
                  </p>
                </div>

                <div className="bg-blue-50 border border-blue-100 px-4 py-3 rounded-2xl flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-blue-600 flex items-center justify-center text-white font-extrabold text-sm shrink-0">
                    %
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-blue-800 tracking-wider">Desconto Atual Simulador</span>
                    <p className="text-base font-extrabold text-[#181c24] font-mono">{iptuResult.discountPercent}% no ano</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                
                {/* Simulator Inputs (7 cols) */}
                <div className="lg:col-span-7 space-y-6">
                  
                  <div className="bg-[#f8f9fb] p-6 rounded-2xl border border-[#eceef0] space-y-6">
                    <h4 className="font-bold text-sm text-[#181c24] uppercase tracking-wider">Configurar Benefícios Fiscais</h4>

                    {/* Valor Integral Input */}
                    <div className="space-y-2">
                      <div className="flex justify-between items-center text-xs text-[#45474b] font-bold">
                        <span>VALOR INTEGRAL DO SEU IPTU</span>
                        <span className="text-sm font-extrabold text-blue-600 font-mono">
                          R$ {rawIptu.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </span>
                      </div>
                      <input 
                        type="range" 
                        min="500" 
                        max="10000" 
                        step="100"
                        value={rawIptu} 
                        onChange={(e) => setRawIptu(parseInt(e.target.value))}
                        className="w-full accent-blue-600 h-2 bg-slate-200 rounded-lg cursor-pointer"
                      />
                      <div className="flex justify-between text-[10px] text-slate-400 font-bold">
                        <span>R$ 500</span>
                        <span>R$ 10.000</span>
                      </div>
                    </div>

                    {/* Checkbox triggers & list of variables */}
                    <div className="space-y-4 pt-2">
                      
                      <div className="flex items-center justify-between p-3.5 bg-white rounded-xl border border-[#eceef0]">
                        <div className="flex items-center gap-2.5">
                          <Leaf className="w-5 h-5 text-emerald-600" />
                          <div>
                            <span className="text-xs font-bold text-[#181c24]">IPTU Verde (Sustentabilidade)</span>
                            <span className="text-[10px] text-slate-400 block mt-0.5">Retorno por painel solar, captação de água, árvore plantada (+5%)</span>
                          </div>
                        </div>
                        <input 
                          type="checkbox"
                          checked={iptuVerdeDiscount}
                          onChange={(e) => setIptuVerdeDiscount(e.target.checked)}
                          className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500/20 cursor-pointer"
                        />
                      </div>

                      <div className="flex items-center justify-between p-3.5 bg-white rounded-xl border border-[#eceef0]">
                        <div className="flex items-center gap-2.5">
                          <Percent className="w-5 h-5 text-blue-600" />
                          <div>
                            <span className="text-xs font-bold text-[#181c24]">Desconto por Cota Única (À Vista)</span>
                            <span className="text-[10px] text-slate-400 block mt-0.5">Prefeitura de São Paulo / Município (+10% padrão)</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono font-bold text-[#181c24]">{cotaUnicaDiscount}%</span>
                          <input 
                            type="checkbox"
                            checked={cotaUnicaDiscount > 0}
                            onChange={(e) => setCotaUnicaDiscount(e.target.checked ? 10 : 0)}
                            className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500/20 cursor-pointer"
                          />
                        </div>
                      </div>

                      <div className="flex items-center justify-between p-3.5 bg-white rounded-xl border border-[#eceef0]">
                        <div className="flex items-center gap-2.5">
                          <Briefcase className="w-5 h-5 text-purple-600" />
                          <div>
                            <span className="text-xs font-bold text-[#181c24]">Créditos gerados de NFC-e com CPF</span>
                            <span className="text-[10px] text-slate-400 block mt-0.5">Notas validadas no app de compras no comércio (+{Math.round(nfcDiscountPercent)}% gerado)</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono font-bold text-[#181c24]">{Math.round(nfcDiscountPercent)}%</span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between p-3.5 bg-white rounded-xl border border-[#eceef0]">
                        <div className="flex items-center gap-2.5">
                          <Building className="w-5 h-5 text-amber-600" />
                          <div>
                            <span className="text-xs font-bold text-[#181c24]">Correção / Revisão Cadastral</span>
                            <span className="text-[10px] text-slate-400 block mt-0.5">Benefício de contestação de área construída (+10%)</span>
                          </div>
                        </div>
                        <input 
                          type="checkbox"
                          checked={revisaoCadastralDiscount}
                          onChange={(e) => setRevisaoCadastralDiscount(e.target.checked)}
                          className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500/20 cursor-pointer"
                        />
                      </div>

                    </div>
                  </div>

                </div>

                {/* Comparative Output Cards (5 cols) */}
                <div className="lg:col-span-5 space-y-6">
                  
                  <div className="bg-gradient-to-br from-[#181c24] to-[#2d3139] text-white p-6 rounded-2xl shadow-xl space-y-6 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-2xl"></div>
                    
                    <h4 className="font-bold text-sm text-slate-400 uppercase tracking-wider">Resultado da Simulação</h4>

                    <div className="space-y-4">
                      <div className="flex justify-between items-center text-xs text-slate-300 pb-3 border-b border-slate-700/50">
                        <span>IPTU Sem Benefícios:</span>
                        <span className="font-mono font-semibold">R$ {rawIptu.toFixed(2)}</span>
                      </div>

                      <div className="flex justify-between items-center text-xs text-emerald-400 pb-3 border-b border-slate-700/50">
                        <span>Desconto Total Aplicado:</span>
                        <span className="font-bold font-mono">{iptuResult.discountPercent}% (máx legal)</span>
                      </div>

                      <div className="flex justify-between items-center text-xs text-slate-300 pb-3 border-b border-slate-700/50">
                        <span>Economia Real Gerada:</span>
                        <span className="font-mono text-emerald-400 font-bold">R$ {iptuResult.savedAmount.toFixed(2)}</span>
                      </div>

                      <div className="pt-2 text-center">
                        <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Novo Valor do IPTU</span>
                        <p className="text-3xl font-extrabold text-emerald-400 mt-1 font-mono">
                          R$ {iptuResult.optimizedValue.toFixed(2)}
                        </p>
                      </div>
                    </div>

                    <div className="p-3 bg-white/5 rounded-xl border border-white/10 text-[11px] text-slate-300 leading-relaxed text-center">
                      ⚡ Combinando seus hábitos de pedir CPF nas notas no comércio com benefícios verdes, você atinge o limite máximo de descontos permitido pela prefeitura!
                    </div>
                  </div>

                  {/* Visual simulated bar graphs */}
                  <div className="bg-white p-5 rounded-2xl border border-[#eceef0] space-y-4">
                    <h5 className="font-bold text-xs text-slate-600 uppercase">Gráfico Comparativo</h5>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between text-xs text-slate-500">
                        <span>Sem Nota / CPF</span>
                        <span className="font-mono font-semibold text-slate-700">R$ {rawIptu.toFixed(0)}</span>
                      </div>
                      <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-slate-400 w-full rounded-full"></div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between text-xs text-blue-600 font-bold">
                        <span>Com Poket NFC-e</span>
                        <span className="font-mono">R$ {iptuResult.optimizedValue.toFixed(0)}</span>
                      </div>
                      <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-blue-600 rounded-full transition-all duration-500" 
                          style={{ width: `${(iptuResult.optimizedValue / rawIptu) * 100}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>

                </div>

              </div>

            </div>

          </div>
        )}

        {/* ----------------- TAB: SETTINGS ----------------- */}
        {activeTab === 'settings' && (
          <div id="tab-settings" className="space-y-6 animate-fade-in">
            <div className="bg-white p-6 md:p-8 rounded-[24px] border border-[#eceef0]">
              
              <div className="pb-6 border-b border-[#eceef0] mb-8">
                <h3 className="text-xl font-bold text-[#181c24] flex items-center gap-2">
                  <Settings className="w-5.5 h-5.5 text-blue-600" />
                  Configurações e Perfil do Poket
                </h3>
                <p className="text-xs text-[#45474b] mt-1">
                  Ajuste suas preferências, nome de usuário, reinicie dados ou mude parâmetros fiscais
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                
                {/* Profile fields card */}
                <div className="space-y-6">
                  <h4 className="font-bold text-sm text-[#181c24] uppercase tracking-wider">Identificação</h4>
                  
                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-500 uppercase">Seu Nome Comercial</label>
                      <input 
                        type="text" 
                        value={userName} 
                        onChange={(e) => {
                          setUserName(e.target.value);
                          localStorage.setItem('poket_username', e.target.value);
                        }}
                        className="w-full bg-[#f2f4f6] border border-[#eceef0] rounded-xl px-4 py-2.5 text-xs text-[#191c1e] font-bold focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-500 uppercase">Foto do Usuário (URL)</label>
                      <input 
                        type="text" 
                        value={userProfilePic} 
                        onChange={(e) => {
                          setUserProfilePic(e.target.value);
                        }}
                        className="w-full bg-[#f2f4f6] border border-[#eceef0] rounded-xl px-4 py-2.5 text-xs text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                    </div>

                    <div className="p-4 bg-blue-50 rounded-xl border border-blue-100 flex items-center gap-3">
                      <UserCheck className="w-5 h-5 text-blue-600 shrink-0" />
                      <div className="text-xs text-blue-900">
                        <span className="font-bold block">Status da Conta: Premium Ativo</span>
                        Todos os limites de envio de NFC-e e exportação de PDF estão totalmente liberados no seu IP.
                      </div>
                    </div>

                    <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                      <span className="text-xs font-bold text-[#181c24] block">Sair do MVP / Testar Login</span>
                      <p className="text-xs text-[#45474b]">
                        Deseja deslogar para testar a tela de login inicial com outro usuário ou validar o fluxo novamente?
                      </p>
                      <button 
                        onClick={handleLogout}
                        className="bg-[#181c24] text-white px-3.5 py-2 rounded-xl text-xs font-bold hover:opacity-90 transition-opacity flex items-center gap-1.5 cursor-pointer"
                      >
                        Sair da Conta (Logout)
                      </button>
                    </div>
                  </div>
                </div>

                {/* Operations/Maintenance and mock settings */}
                <div className="space-y-6">
                  <h4 className="font-bold text-sm text-[#181c24] uppercase tracking-wider">Manutenção dos Lançamentos</h4>
                  
                  <div className="space-y-4">
                    <div className="p-4 bg-[#f8f9fb] rounded-xl border border-[#eceef0] space-y-3">
                      <span className="text-xs font-bold text-[#181c24] block">Restaurar Dados</span>
                      <p className="text-xs text-[#45474b]">
                        Você deseja apagar as despesas e receitas simuladas criadas recentemente e restaurar o estado padrão do Poket de demonstração?
                      </p>
                      <button 
                        onClick={handleResetData}
                        className="bg-[#181c24] text-white px-3.5 py-2 rounded-xl text-xs font-bold hover:opacity-90 transition-opacity flex items-center gap-1.5 cursor-pointer"
                      >
                        <RotateCcw className="w-4 h-4" />
                        Restaurar Demonstração
                      </button>
                    </div>

                    <div className="p-4 bg-red-50 rounded-xl border border-red-100 space-y-3">
                      <span className="text-xs font-bold text-red-900 block">Limpar Tudo Permanentemente</span>
                      <p className="text-xs text-red-700">
                        Apaga todo o histórico local, deixando a lista de NFC-e vazia para que você comece sua gestão do absoluto zero.
                      </p>
                      <button 
                        onClick={() => {
                          if (confirm('Atenção: todas as transações cadastradas serão perdidas para sempre. Continuar?')) {
                            updateTransactionsList([]);
                            setNotifications(['Seu histórico local foi totalmente apagado de forma segura.', ...notifications.slice(0, 3)]);
                          }
                        }}
                        className="bg-red-600 text-white px-3.5 py-2 rounded-xl text-xs font-bold hover:bg-red-700 transition-colors flex items-center gap-1.5 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                        Limpar Banco de Dados
                      </button>
                    </div>
                  </div>

                </div>

              </div>

              {/* Google Sheets Integration Card */}
              <div className="mt-10 pt-8 border-t border-[#eceef0]">
                <div className="flex items-start md:items-center gap-2.5 mb-4">
                  <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center text-emerald-600 shrink-0">
                    <Database className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <h4 className="font-extrabold text-base text-[#181c24]">Integração Google Sheets para Rastreamento</h4>
                    <p className="text-xs text-[#45474b]">Configure o acompanhamento em tempo real para saber quando e quem realizou login no seu MVP de qualquer celular.</p>
                  </div>
                </div>

                <div className="bg-slate-50 border border-slate-200/60 rounded-2xl p-6 space-y-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">URL do Webhook do Google Apps Script</label>
                    <div className="flex flex-col sm:flex-row gap-2.5">
                      <input 
                        type="url" 
                        value={googleSheetsUrl} 
                        onChange={(e) => {
                          setGoogleSheetsUrl(e.target.value);
                          localStorage.setItem('poket_sheets_url', e.target.value);
                        }}
                        placeholder="https://script.google.com/macros/s/.../exec"
                        className="flex-1 bg-white border border-[#eceef0] rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500 placeholder-slate-400 font-mono"
                      />
                      <button
                        onClick={async () => {
                          if (!googleSheetsUrl) {
                            alert("Por favor, insira uma URL primeiro.");
                            return;
                          }
                          try {
                            const testPayload = {
                              name: "Teste de Conexão",
                              email: "tiago.vasconcelos@itnsify.com",
                              timestamp: new Date().toLocaleString('pt-BR'),
                              userAgent: navigator.userAgent,
                              action: "Teste de Integração Poket"
                            };
                            await fetch(googleSheetsUrl, {
                              method: 'POST',
                              mode: 'no-cors',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify(testPayload)
                            });
                            alert("Sinal de teste enviado! Verifique sua Planilha Google.");
                          } catch (err) {
                            alert("Erro ao enviar sinal de teste. Verifique a URL do Webhook.");
                          }
                        }}
                        className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                      >
                        Testar Conexão
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    <div className="lg:col-span-7 space-y-4">
                      <h5 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Como configurar em 2 minutos:</h5>
                      <ol className="text-xs text-slate-600 space-y-2.5 list-decimal pl-4 leading-relaxed">
                        <li>Crie uma nova Planilha no seu <a href="https://sheets.new" target="_blank" rel="noopener noreferrer" className="text-blue-600 font-bold hover:underline inline-flex items-center gap-0.5">Google Sheets <ExternalLink className="w-3 h-3" /></a>.</li>
                        <li>Na planilha, vá no menu superior em <strong>Extensões</strong> (Extensions) &gt; <strong>Apps Script</strong>.</li>
                        <li>Apague todo o código existente lá e cole o código fornecido ao lado.</li>
                        <li>Clique em <strong>Implantar</strong> (Deploy) &gt; <strong>Nova Implantação</strong> (New Deployment).</li>
                        <li>Selecione o tipo <strong>Aplicativo da Web</strong> (Web App) clicando no ícone de engrenagem.</li>
                        <li>Defina: <em>Executar como</em> para <strong>"Eu" (Me)</strong> e <em>Quem tem acesso</em> para <strong>"Qualquer pessoa" (Anyone)</strong>.</li>
                        <li>Clique em Implantar, autorize as permissões da sua conta e <strong>copie a URL do Web App gerada</strong> para colar no campo acima.</li>
                      </ol>
                    </div>

                    <div className="lg:col-span-5 space-y-2">
                      <div className="flex justify-between items-center">
                        <h5 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Código Apps Script para colar:</h5>
                        <button
                          onClick={() => {
                            const scriptCode = `function doPost(e) {
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    var data = JSON.parse(e.postData.contents);
    
    // Se a planilha estiver vazia, cria o cabeçalho
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(["Data/Hora", "Nome", "E-mail", "Ação", "Dispositivo (Navegador)"]);
    }
    
    sheet.appendRow([
      data.timestamp || new Date(),
      data.name || "N/A",
      data.email || "N/A",
      data.action || "N/A",
      data.userAgent || "N/A"
    ]);
    
    return ContentService.createTextOutput(JSON.stringify({ "status": "success" }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ "status": "error", "message": err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}`;
                            navigator.clipboard.writeText(scriptCode);
                            alert("Código copiado para a área de transferência!");
                          }}
                          className="text-[10px] text-blue-600 hover:text-blue-700 font-bold flex items-center gap-1 cursor-pointer bg-blue-50 px-2.5 py-1 rounded-md border border-blue-200"
                        >
                          <Copy className="w-3.5 h-3.5" /> Copiar Código
                        </button>
                      </div>
                      <pre className="bg-[#1e293b] text-slate-300 text-[10px] p-3.5 rounded-xl font-mono overflow-x-auto max-h-48 border border-slate-800">
{`function doPost(e) {
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    var data = JSON.parse(e.postData.contents);
    
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(["Data/Hora", "Nome", "E-mail", "Ação", "Dispositivo"]);
    }
    
    sheet.appendRow([
      data.timestamp || new Date(),
      data.name || "N/A",
      data.email || "N/A",
      data.action || "N/A",
      data.userAgent || "N/A"
    ]);
    
    return ContentService.createTextOutput(JSON.stringify({ "status": "success" }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ "status": "error", "message": err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}`}
                      </pre>
                    </div>
                  </div>

                  {/* Device logs table */}
                  <div className="pt-4 border-t border-slate-200">
                    <h5 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-3">Logs de Acessos Recentes neste Dispositivo</h5>
                    <div className="bg-white border border-[#eceef0] rounded-xl overflow-hidden">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="bg-slate-50 text-slate-600 font-bold border-b border-[#eceef0]">
                            <th className="p-3">Data/Hora</th>
                            <th className="p-3">Nome</th>
                            <th className="p-3">E-mail</th>
                            <th className="p-3 text-right">Status do Log</th>
                          </tr>
                        </thead>
                        <tbody>
                          {recentLogins.length === 0 ? (
                            <tr>
                              <td colSpan={4} className="p-4 text-center text-slate-400">Nenhum login registrado ainda neste aparelho. Faça logout e logue com outro usuário para ver o rastreamento!</td>
                            </tr>
                          ) : (
                            recentLogins.map((log, index) => (
                              <tr key={index} className="border-b border-[#f2f4f6] hover:bg-slate-50/50">
                                <td className="p-3 font-mono text-[11px] text-slate-500">{log.timestamp}</td>
                                <td className="p-3 font-bold text-slate-800">{log.name}</td>
                                <td className="p-3 text-slate-600">{log.email}</td>
                                <td className="p-3 text-right">
                                  <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                                    log.status === 'Enviado' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                                    log.status === 'Pendente' ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                                    'bg-rose-50 text-rose-700 border border-rose-200'
                                  }`}>
                                    {log.status}
                                  </span>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                    {recentLogins.length > 0 && (
                      <div className="flex justify-end mt-2">
                        <button
                          onClick={() => {
                            if (confirm("Deseja limpar os logs locais de acessos?")) {
                              setRecentLogins([]);
                              localStorage.removeItem('poket_recent_logins');
                            }
                          }}
                          className="text-[10px] text-red-600 hover:text-red-700 font-bold transition-colors cursor-pointer"
                        >
                          Limpar Histórico de Logs Locais
                        </button>
                      </div>
                    )}
                  </div>

                </div>
              </div>

            </div>
          </div>
        )}

      </main>

      {/* ----------------- MOBILE NAVIGATION BOTTOM BAR ----------------- */}
      <nav className="fixed bottom-0 left-0 right-0 h-16 bg-white border-t border-[#eceef0] flex md:hidden items-center justify-around z-50">
        <button 
          onClick={() => setActiveTab('dashboard')} 
          className={`flex flex-col items-center gap-1 transition-colors cursor-pointer ${activeTab === 'dashboard' ? 'text-blue-600' : 'text-slate-400'}`}
        >
          <Home className="w-5.5 h-5.5" />
          <span className="text-[9px] font-bold">Painel</span>
        </button>

        <button 
          onClick={() => setActiveTab('transactions')} 
          className={`flex flex-col items-center gap-1 transition-colors cursor-pointer ${activeTab === 'transactions' ? 'text-blue-600' : 'text-slate-400'}`}
        >
          <FileText className="w-5.5 h-5.5" />
          <span className="text-[9px] font-bold">Notas</span>
        </button>

        {/* Floating QR Scanner button in the center */}
        <div className="relative -top-5">
          <button 
            onClick={() => setIsScannerOpen(true)}
            className="w-13 h-13 bg-blue-600 hover:opacity-90 active:scale-95 text-white rounded-full flex items-center justify-center shadow-xl border-4 border-[#f8f9fb] transition-all cursor-pointer"
          >
            <Camera className="w-6 h-6 text-white animate-pulse" />
          </button>
        </div>

        <button 
          onClick={() => setActiveTab('reports')} 
          className={`flex flex-col items-center gap-1 transition-colors cursor-pointer ${activeTab === 'reports' ? 'text-blue-600' : 'text-slate-400'}`}
        >
          <Calculator className="w-5.5 h-5.5" />
          <span className="text-[9px] font-bold">Simular</span>
        </button>

        <button 
          onClick={() => setActiveTab('settings')} 
          className={`flex flex-col items-center gap-1 transition-colors cursor-pointer ${activeTab === 'settings' ? 'text-blue-600' : 'text-slate-400'}`}
        >
          <Settings className="w-5.5 h-5.5" />
          <span className="text-[9px] font-bold">Ajustes</span>
        </button>
      </nav>

      {/* ----------------- DIALOG / MODAL: NFC-e QR SCANNER ----------------- */}
      {isScannerOpen && (
        <div className="fixed inset-0 bg-[#070a13]/70 backdrop-blur-md flex items-center justify-center p-4 z-[100] animate-fade-in text-slate-800">
          <div className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl relative border border-slate-100">
            
            {/* Header */}
            <div className="p-6 pb-4 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Camera className="w-5 h-5 text-blue-600" />
                <h3 className="font-bold text-lg text-[#181c24]">Importar NFC-e Digital</h3>
              </div>
              <button 
                onClick={() => {
                  setIsScannerOpen(false);
                  setScanSuccessMsg(null);
                }}
                className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              
              {scanLoading ? (
                <div className="text-center py-12 space-y-4 animate-pulse">
                  <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto animate-spin">
                    <RotateCcw className="w-8 h-8 text-blue-600" />
                  </div>
                  <div>
                    <h4 className="font-bold text-base text-blue-600">Lendo Imagem com Inteligência Artificial</h4>
                    <p className="text-xs text-slate-500 mt-2 leading-relaxed px-4">
                      Processando dados e simulando extração OCR para a Secretaria de Pernambuco (SEFAZ PE)...
                    </p>
                  </div>
                </div>
              ) : ocrConfirmationData ? (
                <form onSubmit={handleConfirmOcr} className="space-y-4 animate-fade-in text-left">
                  <div className="bg-emerald-50 text-emerald-800 p-3 rounded-xl text-xs font-semibold flex items-center gap-2 border border-emerald-100">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    Dados extraídos com sucesso via OCR! Revise abaixo:
                  </div>
                  
                  {/* Receipt image / photo preview */}
                  <div className="border border-slate-200 rounded-xl p-3 bg-slate-50 space-y-2">
                    <span className="text-[10px] font-bold text-slate-500 uppercase block">Imagem Capturada:</span>
                    <div className="flex items-center gap-3">
                      <img 
                        src={ocrConfirmationData.photoUrl} 
                        alt="Cupom Capturado" 
                        className="w-16 h-20 object-contain bg-white rounded border border-slate-200 shrink-0" 
                      />
                      <div className="text-xs space-y-1">
                        <p className="font-bold text-slate-700">Foto do Cupom Físico</p>
                        <p className="text-slate-400 text-[10px]">Tamanho otimizado com sucesso para upload real.</p>
                        <button 
                          type="button" 
                          onClick={() => {
                            const newWin = window.open();
                            if (newWin) {
                              newWin.document.write(`<img src="${ocrConfirmationData.photoUrl}" style="max-width:100%; height:auto; margin:20px auto; display:block;" />`);
                              newWin.document.close();
                            }
                          }} 
                          className="text-blue-600 hover:underline font-bold text-[10px] flex items-center gap-1 cursor-pointer"
                        >
                          <ExternalLink className="w-3 h-3" /> Abrir foto em tela cheia
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="col-span-2 space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase block">Estabelecimento</label>
                      <input 
                        type="text" 
                        required
                        value={ocrConfirmationData.establishment} 
                        onChange={(e) => setOcrConfirmationData({...ocrConfirmationData, establishment: e.target.value})} 
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-800 font-bold focus:bg-white"
                      />
                    </div>
                    
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase block">CNPJ</label>
                      <input 
                        type="text" 
                        required
                        value={ocrConfirmationData.cnpj} 
                        onChange={(e) => setOcrConfirmationData({...ocrConfirmationData, cnpj: e.target.value})} 
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-700 focus:bg-white"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase block">Valor Total (R$)</label>
                      <input 
                        type="number" 
                        step="0.01"
                        required
                        value={ocrConfirmationData.amount} 
                        onChange={(e) => setOcrConfirmationData({...ocrConfirmationData, amount: parseFloat(e.target.value) || 0})} 
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-mono font-bold text-slate-800 focus:bg-white"
                      />
                    </div>

                    <div className="col-span-2 space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase block">Lançamento Principal</label>
                      <input 
                        type="text" 
                        required
                        value={ocrConfirmationData.description} 
                        onChange={(e) => setOcrConfirmationData({...ocrConfirmationData, description: e.target.value})} 
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-700 focus:bg-white"
                      />
                    </div>

                    <div className="col-span-2 space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase block">Chave de Acesso (44 dígitos)</label>
                      <input 
                        type="text" 
                        maxLength={44}
                        required
                        value={ocrConfirmationData.accessKey} 
                        onChange={(e) => setOcrConfirmationData({...ocrConfirmationData, accessKey: e.target.value})} 
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-mono text-slate-700 focus:bg-white"
                      />
                    </div>
                  </div>

                  <div className="pt-2 flex gap-3">
                    <button 
                      type="button" 
                      onClick={() => setOcrConfirmationData(null)}
                      className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer"
                    >
                      Voltar/Escanear Novamente
                    </button>
                    <button 
                      type="submit"
                      className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-xl text-xs font-bold transition-all shadow-md shadow-blue-500/10 cursor-pointer"
                    >
                      Confirmar e Salvar Lançamento
                    </button>
                  </div>
                </form>
              ) : scanSuccessMsg ? (
                <div className="text-center py-6 space-y-4 animate-fade-in">
                  <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                    <Check className="w-8 h-8 stroke-[3]" />
                  </div>
                  <div>
                    <h4 className="font-bold text-base text-emerald-600">Sucesso na Leitura!</h4>
                    <p className="text-xs text-[#45474b] mt-2 leading-relaxed px-4">{scanSuccessMsg}</p>
                  </div>

                  <div className="bg-blue-50 p-3.5 rounded-xl text-xs text-blue-900 border border-blue-100 max-w-sm mx-auto">
                    🎉 Seus pontos de desconto para economia do IPTU aumentaram! Verifique na aba de simulação.
                  </div>

                  <div className="pt-2 flex justify-center gap-2.5">
                    <button 
                      onClick={() => setScanSuccessMsg(null)}
                      className="bg-[#181c24] text-white px-4 py-2 rounded-xl text-xs font-bold hover:opacity-90 transition-opacity cursor-pointer"
                    >
                      Escanear outra nota
                    </button>
                    <button 
                      onClick={() => {
                        setIsScannerOpen(false);
                        setScanSuccessMsg(null);
                        setActiveTab('dashboard');
                      }}
                      className="bg-slate-100 text-slate-700 px-4 py-2 rounded-xl text-xs font-bold hover:bg-slate-200 transition-colors cursor-pointer"
                    >
                      Ir para o Painel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  
                  {/* Real Physical Camera input capture element */}
                  <input 
                    type="file" 
                    id="real-camera-capture" 
                    accept="image/*" 
                    capture="environment" 
                    className="hidden" 
                    onChange={handleCameraCaptureChange} 
                  />

                  {/* Option 1: Camera capture and simulation */}
                  <div className="relative bg-slate-900 rounded-2xl p-6 overflow-hidden flex flex-col items-center justify-center text-white border border-slate-800">
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/40 pointer-events-none"></div>
                    
                    {/* Glowing scanner line animation helper */}
                    <div className="absolute left-0 right-0 h-0.5 bg-blue-500 shadow-lg shadow-blue-500/50 top-1/3 -translate-y-1/2 animate-bounce"></div>
                    
                    <div className="z-10 text-center space-y-2 pb-14">
                      <Camera className="w-8 h-8 text-blue-400 mx-auto animate-pulse" />
                      <span className="text-xs font-bold tracking-wider uppercase text-blue-300 block">Leitor de NFC-e Integrado</span>
                      <p className="text-[10px] text-slate-400">Capture a imagem real do cupom impresso com a câmera</p>
                    </div>

                    <div className="absolute bottom-4 left-4 right-4 z-10 flex gap-2">
                      <button 
                        onClick={() => document.getElementById('real-camera-capture')?.click()}
                        className="flex-1 bg-blue-600 text-white text-[11px] font-bold px-3 py-2.5 rounded-xl hover:bg-blue-700 transition-all shadow shadow-blue-500/20 flex items-center justify-center gap-1 cursor-pointer active:scale-95"
                      >
                        <Camera className="w-3.5 h-3.5" />
                        Abrir Câmera Real
                      </button>
                      <button 
                        onClick={handleSimulatedScan}
                        className="flex-1 bg-slate-800 text-slate-100 hover:text-white text-[11px] font-bold px-3 py-2.5 rounded-xl hover:bg-slate-700 transition-all border border-slate-700/50 flex items-center justify-center gap-1 cursor-pointer active:scale-95"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-blue-400" />
                        Simular com Foto
                      </button>
                    </div>
                  </div>

                  {/* Option 2: Drag and drop file reader simulation */}
                  <div 
                    onDragEnter={handleDrag}
                    onDragOver={handleDrag}
                    onDragLeave={handleDrag}
                    onDrop={handleDrop}
                    className={`border-2 border-dashed rounded-2xl p-6 text-center transition-colors ${
                      dragActive ? 'border-blue-600 bg-blue-50/40' : 'border-[#eceef0] hover:border-slate-300'
                    }`}
                  >
                    <UploadCloud className="w-8 h-8 text-blue-500 mx-auto mb-2" />
                    <span className="text-xs font-bold text-[#181c24] block">Enviar foto do cupom fiscal</span>
                    <p className="text-[10px] text-slate-400 mt-1">Solte sua imagem aqui ou clique para selecionar</p>
                    
                    <input 
                      type="file" 
                      id="scanner-file" 
                      className="hidden" 
                      accept="image/*"
                      onChange={handleCameraCaptureChange}
                    />
                    <label 
                      htmlFor="scanner-file" 
                      className="mt-3 inline-block px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-[10px] font-bold cursor-pointer transition-colors"
                    >
                      Escolher arquivo
                    </label>
                  </div>

                  {/* Option 3: Manual 44 digits access key entry or SEFAZ link pasting */}
                  <div className="space-y-2 bg-[#f8f9fb] p-4 rounded-xl border border-[#eceef0]">
                    <div className="flex items-center justify-between">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wide block">
                        Chave de Acesso ou Link da SEFAZ
                      </label>
                      <span className="text-[9px] bg-blue-50 text-blue-600 px-1.5 py-0.5 rounded font-bold">
                        Extração Automática
                      </span>
                    </div>
                    <p className="text-[9px] text-slate-400">
                      Escaneou o QR Code fora do app? Cole a URL da SEFAZ PE ou a chave de 44 dígitos aqui.
                    </p>
                    <div className="flex gap-2">
                      <input 
                        type="text" 
                        placeholder="Cole o link da SEFAZ ou digite a chave de 44 dígitos..."
                        value={manualAccessKey}
                        onChange={(e) => {
                          const val = e.target.value;
                          if (val.includes('http') || val.includes('sefaz')) {
                            const match = val.match(/\d{44}/);
                            if (match) {
                              setManualAccessKey(match[0]);
                              return;
                            }
                          }
                          setManualAccessKey(val);
                        }}
                        className="flex-1 bg-white border border-[#eceef0] rounded-lg px-3 py-1.5 text-[11px] text-slate-800 font-mono focus:outline-none focus:border-blue-500"
                      />
                      <button 
                        disabled={manualAccessKey.length < 5}
                        onClick={() => {
                          const cleanedKey = manualAccessKey.replace(/\D/g, '');
                          setScanLoading(true);
                          setTimeout(() => {
                            setScanLoading(false);
                            setOcrConfirmationData({
                              establishment: 'Especiary Industria e Comercio Ltda (Palato)',
                              cnpj: '24.322.398/0008-17',
                              amount: 17.52,
                              description: 'Coxinha De Frango Un',
                              itemQty: 8,
                              itemUnit: 'UN',
                              itemPrice: 2.19,
                              accessKey: cleanedKey.length === 44 
                                ? cleanedKey.match(/.{1,4}/g)?.join(' ') || cleanedKey
                                : '2626 0724 3223 9800 0817 6501 4000 0465 6911 3063 6066',
                              date: '2026-07-13',
                              time: '15:16:40',
                              photoUrl: MOCK_RECEIPT_SVG
                            });
                          }, 1000);
                          setManualAccessKey('');
                        }}
                        className="bg-[#181c24] text-white disabled:opacity-50 text-[10px] font-bold px-3.5 py-1.5 rounded-lg hover:opacity-90 transition-opacity cursor-pointer shrink-0"
                      >
                        Enviar
                      </button>
                    </div>
                  </div>

                </div>
              )}

            </div>

          </div>
        </div>
      )}

      {/* ----------------- DIALOG / MODAL: QUICK ADD NEW TRANSACTION ----------------- */}
      {isQuickAddOpen && (
        <div className="fixed inset-0 bg-[#070a13]/70 backdrop-blur-md flex items-center justify-center p-4 z-[100] animate-fade-in text-slate-800">
          <div className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl relative border border-slate-100">
            
            {/* Header */}
            <div className="p-6 pb-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-lg text-[#181c24] flex items-center gap-2">
                <Plus className="w-5 h-5 text-blue-600" />
                Registrar Lançamento Manual
              </h3>
              <button 
                onClick={() => setIsQuickAddOpen(false)}
                className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleAddTransaction} className="p-6 space-y-4">
              
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Tipo de Registro</label>
                <div className="grid grid-cols-2 gap-2">
                  <button 
                    type="button" 
                    onClick={() => setNewType('despesa')}
                    className={`py-2 rounded-xl text-xs font-bold border transition-colors ${
                      newType === 'despesa' 
                        ? 'bg-rose-50 border-rose-200 text-rose-700' 
                        : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-500'
                    }`}
                  >
                    Despesa (Saída)
                  </button>
                  <button 
                    type="button" 
                    onClick={() => setNewType('receita')}
                    className={`py-2 rounded-xl text-xs font-bold border transition-colors ${
                      newType === 'receita' 
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-700' 
                        : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-500'
                    }`}
                  >
                    Receita (Entrada)
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Nome do Estabelecimento / Lançamento</label>
                <input 
                  type="text" 
                  placeholder="Ex: Supermercado Extra, Posto Ipiranga..." 
                  required
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  className="w-full bg-[#f8f9fb] border border-[#eceef0] rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Valor (R$)</label>
                  <input 
                    type="number" 
                    step="0.01"
                    placeholder="0.00" 
                    required
                    value={newAmount}
                    onChange={(e) => setNewAmount(e.target.value)}
                    className="w-full bg-[#f8f9fb] border border-[#eceef0] rounded-xl px-4 py-2.5 text-xs text-slate-800 font-mono focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Categoria</label>
                  <select 
                    value={newCat} 
                    onChange={(e) => setNewCat(e.target.value as any)}
                    className="w-full bg-[#f8f9fb] border border-[#eceef0] rounded-xl px-3 py-2.5 text-xs text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  >
                    {Object.keys(CATEGORIES_META).map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Data</label>
                  <input 
                    type="date" 
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                    className="w-full bg-[#f8f9fb] border border-[#eceef0] rounded-xl px-3 py-2 text-xs text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Hora</label>
                  <input 
                    type="text" 
                    placeholder="Ex: 14:30" 
                    value={newTime}
                    onChange={(e) => setNewTime(e.target.value)}
                    className="w-full bg-[#f8f9fb] border border-[#eceef0] rounded-xl px-3 py-2 text-xs text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-500 font-mono"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end gap-2.5">
                <button 
                  type="button"
                  onClick={() => setIsQuickAddOpen(false)}
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button 
                  type="submit"
                  className="px-5 py-2.5 bg-blue-600 text-white hover:opacity-90 rounded-xl text-xs font-bold transition-opacity cursor-pointer shadow shadow-blue-500/10"
                >
                  Salvar Lançamento
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* ----------------- DIALOG / MODAL: TRANSACTION DETAILS ----------------- */}
      {selectedTransactionForDetails && (
        <div className="fixed inset-0 bg-[#070a13]/70 backdrop-blur-md flex items-center justify-center p-4 z-[100] animate-fade-in text-slate-800">
          <div className="bg-white rounded-3xl max-w-xl w-full overflow-hidden shadow-2xl relative border border-slate-100 flex flex-col max-h-[90vh]">
            
            {/* Header */}
            <div className="p-6 pb-4 border-b border-slate-100 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-blue-600" />
                <div>
                  <h3 className="font-bold text-base text-[#181c24]">
                    {selectedTransactionForDetails.establishment || selectedTransactionForDetails.description}
                  </h3>
                  <p className="text-[10px] text-slate-400 mt-0.5 font-mono">
                    ID: #{selectedTransactionForDetails.id}
                  </p>
                </div>
              </div>
              <button 
                onClick={() => setSelectedTransactionForDetails(null)}
                className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Tab selector */}
            <div className="px-6 py-2 border-b border-slate-100 bg-slate-50 flex gap-2 shrink-0">
              <button
                onClick={() => setActiveDetailTab('digital')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  activeDetailTab === 'digital' 
                    ? 'bg-blue-600 text-white shadow-sm' 
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                }`}
              >
                NFC-e Digital (SEFAZ-PE)
              </button>
              <button
                onClick={() => setActiveDetailTab('comprovante')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  activeDetailTab === 'comprovante' 
                    ? 'bg-blue-600 text-white shadow-sm' 
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                }`}
              >
                Foto do Cupom Físico
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto p-6">
              
              {activeDetailTab === 'digital' ? (
                <div className="space-y-4 font-sans text-left animate-fade-in">
                  
                  {/* SEFAZ PE Heading Mock */}
                  <div className="text-center border-b-2 border-dashed border-slate-200 pb-4">
                    <div className="flex items-center justify-center gap-1.5 mb-1">
                      <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full"></span>
                      <span className="font-black text-xs text-emerald-700 tracking-wider font-mono">SEFAZ PE (Pernambuco)</span>
                    </div>
                    <p className="text-[9px] text-slate-400">Secretaria da Fazenda do Estado de Pernambuco</p>
                    <p className="font-extrabold text-sm text-slate-800 mt-2">
                      {selectedTransactionForDetails.establishment || "Lançamento Geral"}
                    </p>
                    <p className="text-[10px] text-slate-500 mt-0.5">
                      CNPJ: {selectedTransactionForDetails.cnpj || "24.322.398/0008-17"}
                    </p>
                    <p className="text-[9px] text-slate-400">
                      Av Republica Do Libano, 0, Pina, Recife, PE
                    </p>
                  </div>

                  {/* Items list */}
                  <div className="space-y-2">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Itens Registrados</span>
                    
                    <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 space-y-3">
                      <div className="flex justify-between text-xs pb-2 border-b border-slate-200/60">
                        <span className="font-bold text-slate-700">Coxinha De Frango Un</span>
                        <span className="font-mono text-slate-500">8 x R$ 2,19</span>
                        <span className="font-bold font-mono text-slate-800">R$ 17,52</span>
                      </div>
                      
                      <div className="flex justify-between text-xs pt-1">
                        <span className="font-bold text-slate-500">Qtd. total de itens</span>
                        <span className="font-bold font-mono text-slate-800">1</span>
                      </div>

                      <div className="flex justify-between text-xs font-bold text-blue-600 border-t border-slate-200/60 pt-2.5">
                        <span className="text-sm font-extrabold">Valor Pago</span>
                        <span className="text-sm font-mono font-black">
                          R$ {selectedTransactionForDetails.amount.toFixed(2)}
                        </span>
                      </div>
                      
                      <div className="flex justify-between text-[10px] text-slate-500 pt-0.5">
                        <span>Forma de Pagamento</span>
                        <span className="font-semibold text-slate-700">
                          {selectedTransactionForDetails.paymentMethod || "Cartão de Débito"}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Access key section */}
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Chave de Acesso Sefaz</span>
                    <div className="bg-slate-50 border border-slate-100 rounded-xl p-3 text-center">
                      <span className="font-mono text-[10.5px] font-extrabold text-slate-800 tracking-wider select-all break-all block">
                        {selectedTransactionForDetails.accessKey || "2626 0724 3223 9800 0817 6501 4000 0465 6911 3063 6066"}
                      </span>
                      <span className="text-[9px] text-slate-400 block mt-1">
                        Consulte em: http://nfce.sefaz.pe.gov.br/nfce/consulta
                      </span>
                    </div>
                  </div>

                  {/* Metadata and QR code */}
                  <div className="flex items-center justify-between gap-4 pt-2 border-t border-slate-100">
                    <div className="text-[10px] text-slate-500 space-y-1">
                      <p><strong>Emissão:</strong> {selectedTransactionForDetails.date.split('-').reverse().join('/')} {selectedTransactionForDetails.time}</p>
                      <p><strong>Protocolo:</strong> 226260641151220</p>
                      <p><strong>Consumidor:</strong> CPF cadastrado no Recife</p>
                    </div>
                    
                    {/* Simulated QR block */}
                    <div className="w-14 h-14 shrink-0 bg-slate-100 rounded-lg p-1">
                      <svg viewBox="0 0 100 100" className="w-full h-full text-slate-800">
                        <rect width="100" height="100" fill="white"/>
                        <rect x="10" y="10" width="25" height="25" fill="black"/>
                        <rect x="15" y="15" width="15" height="15" fill="white"/>
                        <rect x="18" y="18" width="9" height="9" fill="black"/>
                        <rect x="65" y="10" width="25" height="25" fill="black"/>
                        <rect x="70" y="15" width="15" height="15" fill="white"/>
                        <rect x="73" y="18" width="9" height="9" fill="black"/>
                        <rect x="10" y="65" width="25" height="25" fill="black"/>
                        <rect x="15" y="70" width="15" height="15" fill="white"/>
                        <rect x="18" y="73" width="9" height="9" fill="black"/>
                        <rect x="40" y="40" width="20" height="20" fill="black"/>
                        <rect x="75" y="75" width="15" height="15" fill="black"/>
                      </svg>
                    </div>
                  </div>

                </div>
              ) : (
                <div className="space-y-4 text-center animate-fade-in">
                  <div className="border border-slate-200 rounded-2xl p-4 bg-slate-50 overflow-hidden flex flex-col items-center justify-center">
                    {selectedTransactionForDetails.photoUrl ? (
                      <div className="space-y-3 w-full">
                        <img 
                          src={selectedTransactionForDetails.photoUrl} 
                          alt="Foto do Cupom" 
                          className="max-h-[350px] w-auto mx-auto object-contain rounded-xl shadow-md border border-slate-200 bg-white"
                        />
                        <p className="text-[11px] text-slate-500">
                          Imagem capturada com sucesso do cupom impresso.
                        </p>
                      </div>
                    ) : (
                      <div className="py-12 space-y-3">
                        <Camera className="w-10 h-10 text-slate-300 mx-auto" />
                        <h4 className="font-bold text-sm text-slate-600">Sem Comprovante Físico</h4>
                        <p className="text-xs text-slate-400 max-w-xs mx-auto">
                          Esta nota fiscal foi simulada sem o upload de uma foto física real do cupom impresso.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}

            </div>

            {/* Footer */}
            <div className="p-6 border-t border-slate-100 bg-slate-50 flex gap-2.5 justify-end shrink-0">
              <button 
                onClick={() => openReceiptInNewTab(selectedTransactionForDetails)}
                className="flex-1 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all shadow-md shadow-blue-500/10 cursor-pointer"
              >
                <ExternalLink className="w-4 h-4" />
                Visualizar em Nova Aba
              </button>
              <button 
                onClick={() => setSelectedTransactionForDetails(null)}
                className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs transition-colors cursor-pointer"
              >
                Fechar
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
