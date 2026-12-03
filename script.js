/* ==========================================================================
   MY EXPORT WORLD - Core JavaScript Logic (script.js)
   Features:
   - Custom Single Page Application (SPA) view-routing
   - Sticky Header scroll states
   - Inquiry Form processing and LocalStorage database
   - Pre-filled dynamic inquiries based on product actions
   - Administrative panel with Direct Excel Exporter (.csv)
   - Dynamic micro-interactions and Toast system
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

  // --- Clean URL Address Bar Extension Handler ---
  (function handleCleanUrls() {
    let path = window.location.pathname;
    if (path.endsWith('.html')) {
      let clean = path.replace(/\.html$/, '');
      if (clean.endsWith('/index')) {
        clean = clean.replace(/\/index$/, '/');
      }
      if (window.location.protocol.startsWith('http')) {
        window.history.replaceState(null, '', clean + window.location.search + window.location.hash);
      }
    }
  })();

  // --- Smooth Scroll Reveal & Entrance Rendering Animations ---
  (function initScrollReveal() {
    const targetElements = document.querySelectorAll(
      '.product-card, .stat-counter-card, .pillar-card, .term-card, .certificate-card, .blog-card, .partner-card, .section-header, .about-intro-grid, .contact-card, .reveal-on-scroll'
    );

    targetElements.forEach((el, idx) => {
      if (!el.classList.contains('reveal-on-scroll')) {
        el.classList.add('reveal-on-scroll');
      }
      const staggerClass = `reveal-delay-${(idx % 4) + 1}`;
      if (!el.classList.contains('reveal-delay-1') && !el.classList.contains('reveal-delay-2') && !el.classList.contains('reveal-delay-3') && !el.classList.contains('reveal-delay-4')) {
        el.classList.add(staggerClass);
      }
    });

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('reveal-visible');
            obs.unobserve(entry.target);
          }
        });
      }, {
        threshold: 0.1,
        rootMargin: '0px 0px -30px 0px'
      });

      document.querySelectorAll('.reveal-on-scroll').forEach(el => observer.observe(el));
    } else {
      document.querySelectorAll('.reveal-on-scroll').forEach(el => el.classList.add('reveal-visible'));
    }
  })();

  // --- Firebase Cloud Database Setup ---
  const firebaseConfig = {
    apiKey: "AIzaSyDghJ_xAllf53HxEVdGVgAPlM2-hWJVI14",
    authDomain: "website-ab545.firebaseapp.com",
    projectId: "website-ab545",
    storageBucket: "website-ab545.firebasestorage.app",
    messagingSenderId: "682556744579",
    appId: "1:682556744579:web:e46019c337a4f2940b4cb6",
    measurementId: "G-QYTRY98GDT"
  };

  let db = null;
  if (typeof firebase !== 'undefined') {
    if (!firebase.apps.length) {
      firebase.initializeApp(firebaseConfig);
    }
    db = firebase.firestore();
  }
  // --- Mobile Navigation Toggle ---
  const mobileNavToggle = document.getElementById('mobileNavToggle');
  const navMenu = document.getElementById('navMenu');

  if (mobileNavToggle && navMenu) {
    mobileNavToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      navMenu.classList.toggle('open');
      mobileNavToggle.classList.toggle('active');
    });

    // Close menu when clicking outside of it
    document.addEventListener('click', (e) => {
      if (navMenu.classList.contains('open') && !navMenu.contains(e.target) && e.target !== mobileNavToggle) {
        navMenu.classList.remove('open');
        mobileNavToggle.classList.remove('active');
      }
    });

    // Global data-view navigation delegate
    document.addEventListener('click', (e) => {
      const el = e.target.closest('[data-view]');
      if (el) {
        const view = el.getAttribute('data-view');
        if (view === 'product' || view === 'products') window.location.href = 'products.html';
        else if (view === 'contact') window.location.href = 'contact.html';
        else if (view === 'certificates') window.location.href = 'certificates.html';
        else if (view === 'inquiry') window.location.href = 'inquiry.html';
        else if (view === 'about') window.location.href = 'about.html';
        else if (view === 'blog') window.location.href = 'blog.html';
      }
    });

    // Close menu when clicking a nav link
    const navLinks = navMenu.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        navMenu.classList.remove('open');
        mobileNavToggle.classList.remove('active');
      });
    });

    // Append 'Inquire Now' CTA dynamically inside mobile nav menu if not already there
    if (!navMenu.querySelector('.mobile-menu-cta')) {
      const inquiryLi = document.createElement('li');
      inquiryLi.className = 'mobile-menu-cta';
      inquiryLi.innerHTML = `<a class="nav-link nav-cta-mobile" href="inquiry.html">Inquire Now</a>`;
      navMenu.appendChild(inquiryLi);
    }
  }



  // ==========================================================================
  //  MULTI-LANGUAGE SELECTOR (Google Translate Seamless Integration)
  // ==========================================================================
  (function initLanguageSelector() {
    const LANGUAGES = [
      { code: 'en', name: 'English', flag: '🇬🇧', label: 'EN' },
      { code: 'hi', name: 'हिन्दी (Hindi)', flag: '🇮🇳', label: 'HI' },
      { code: 'ar', name: 'العربية (Arabic)', flag: '🇸🇦', label: 'AR' },
      { code: 'bn', name: 'বাংলা (Bengali)', flag: '🇧🇩', label: 'BN' },
      { code: 'zh-CN', name: '中文 (Chinese)', flag: '🇨🇳', label: 'ZH' },
      { code: 'nl', name: 'Nederlands (Dutch)', flag: '🇳🇱', label: 'NL' },
      { code: 'fr', name: 'Français (French)', flag: '🇫🇷', label: 'FR' },
      { code: 'de', name: 'Deutsch (German)', flag: '🇩🇪', label: 'DE' },
      { code: 'id', name: 'Bahasa Indonesia', flag: '🇮🇩', label: 'ID' },
      { code: 'ja', name: '日本語 (Japanese)', flag: '🇯🇵', label: 'JA' },
      { code: 'ko', name: '한국어 (Korean)', flag: '🇰🇷', label: 'KO' },
      { code: 'ms', name: 'Bahasa Melayu', flag: '🇲🇾', label: 'MS' },
      { code: 'pt', name: 'Português', flag: '🇧🇷', label: 'PT' },
      { code: 'ru', name: 'Русский (Russian)', flag: '🇷🇺', label: 'RU' },
      { code: 'es', name: 'Español (Spanish)', flag: '🇪🇸', label: 'ES' },
      { code: 'sw', name: 'Kiswahili (Swahili)', flag: '🇰🇪', label: 'SW' },
      { code: 'th', name: 'ไทย (Thai)', flag: '🇹🇭', label: 'TH' },
      { code: 'tr', name: 'Türkçe (Turkish)', flag: '🇹🇷', label: 'TR' },
      { code: 'ur', name: 'اردو (Urdu)', flag: '🇵🇰', label: 'UR' },
      { code: 'vi', name: 'Tiếng Việt', flag: '🇻🇳', label: 'VI' }
    ];

    const selector = document.getElementById('langSelector');
    const toggleBtn = document.getElementById('langToggleBtn');
    const btnLabel = document.getElementById('langBtnLabel');
    const dropdown = document.getElementById('langDropdown');
    const listContainer = document.getElementById('langDropdownList');

    if (!selector || !toggleBtn || !listContainer) return;

    /**
     * Aggressively clear ALL googtrans cookie variants.
     * Google Translate sets this cookie inconsistently across browsers
     * on different domain/path combinations. We must nuke them all.
     */
    function clearAllGoogTransCookies() {
      const expiry = 'expires=Thu, 01 Jan 1970 00:00:00 UTC';
      const hostname = window.location.hostname;
      // Compute dot-prefixed domain (e.g. ".myexportworld.com")
      const dotDomain = hostname.startsWith('.') ? hostname : '.' + hostname;
      // Extract root domain from subdomains (e.g. "www.myexportworld.com" → ".myexportworld.com")
      const parts = hostname.split('.');
      const rootDomain = parts.length > 2 ? '.' + parts.slice(-2).join('.') : dotDomain;

      const paths = ['/', ''];
      const domains = ['', hostname, dotDomain, rootDomain];

      paths.forEach(p => {
        domains.forEach(d => {
          let cookieStr = 'googtrans=; ' + expiry;
          if (p) cookieStr += '; path=' + p;
          if (d) cookieStr += '; domain=' + d;
          document.cookie = cookieStr;
        });
      });
    }

    /**
     * Set googtrans cookie on all domain/path variants to ensure
     * Google Translate picks it up regardless of which one it reads.
     */
    function setGoogTransCookie(langCode) {
      const value = '/en/' + langCode;
      const hostname = window.location.hostname;
      const dotDomain = hostname.startsWith('.') ? hostname : '.' + hostname;
      const parts = hostname.split('.');
      const rootDomain = parts.length > 2 ? '.' + parts.slice(-2).join('.') : dotDomain;

      document.cookie = 'googtrans=' + value + '; path=/';
      document.cookie = 'googtrans=' + value + '; path=/; domain=' + hostname;
      document.cookie = 'googtrans=' + value + '; path=/; domain=' + dotDomain;
      if (rootDomain !== dotDomain) {
        document.cookie = 'googtrans=' + value + '; path=/; domain=' + rootDomain;
      }
    }

    // Detect current language from localStorage first, then cookie, fallback to 'en'
    function getCurrentLang() {
      const stored = localStorage.getItem('myexportworld_selected_lang');
      if (stored) return stored;
      const match = document.cookie.match(/googtrans=\/en\/([^;]+)/);
      return match ? match[1] : 'en';
    }

    // Build the dropdown options
    function buildDropdown() {
      const currentLang = getCurrentLang();
      listContainer.innerHTML = '';

      LANGUAGES.forEach(lang => {
        const option = document.createElement('button');
        option.className = 'lang-option' + (lang.code === currentLang ? ' active' : '');
        option.setAttribute('data-lang', lang.code);
        option.innerHTML = `
          <span class="lang-option-flag">${lang.flag}</span>
          <span class="lang-option-name">${lang.name}</span>
        `;
        option.addEventListener('click', () => selectLanguage(lang.code));
        listContainer.appendChild(option);
      });

      // Update button label to current language
      const activeLang = LANGUAGES.find(l => l.code === currentLang) || LANGUAGES[0];
      btnLabel.textContent = activeLang.label;
    }

    // Set Google Translate cookie + localStorage and trigger translation
    function selectLanguage(langCode) {
      selector.classList.remove('open');

      // Always clear existing cookies first to prevent stale state
      clearAllGoogTransCookies();

      if (langCode === 'en') {
        // Reset to English — clear storage, clear cookies, restore DOM, then reload
        localStorage.setItem('myexportworld_selected_lang', 'en');

        // Remove Google Translate's class from <html> element (it adds "translated-ltr" / "translated-rtl")
        const htmlEl = document.documentElement;
        htmlEl.classList.forEach(cls => {
          if (cls.startsWith('translated')) {
            htmlEl.classList.remove(cls);
          }
        });

        // Also try resetting via the combo box before reload (helps clear GT internal state)
        const gtCombo = document.querySelector('.goog-te-combo');
        if (gtCombo) {
          gtCombo.value = '';
          gtCombo.dispatchEvent(new Event('change'));
        }

        // Remove the GT banner iframe body offset
        document.body.style.top = '0px';

        // Reload after a tiny delay to let cookie clearing propagate
        setTimeout(() => {
          window.location.reload();
        }, 50);
        return;
      }

      // Switching to a non-English language
      localStorage.setItem('myexportworld_selected_lang', langCode);
      setGoogTransCookie(langCode);

      // Try programmatic translation via Google Translate widget
      const gtCombo = document.querySelector('.goog-te-combo');
      if (gtCombo) {
        gtCombo.value = langCode;
        gtCombo.dispatchEvent(new Event('change'));
        // Update UI after translation starts
        setTimeout(() => {
          buildDropdown();
        }, 800);
      } else {
        // Widget not loaded yet — reload to apply the cookie-based translation
        window.location.reload();
      }
    }

    // Lazy-load Google Translate only when needed (non-English or user opens language menu)
    let gtScriptLoaded = false;
    function loadGoogleTranslateScript() {
      if (gtScriptLoaded || document.getElementById('gt-element-script')) return;
      gtScriptLoaded = true;
      window.googleTranslateElementInit = function () {
        if (window.google && window.google.translate) {
          new window.google.translate.TranslateElement({
            pageLanguage: 'en',
            includedLanguages: 'ar,bn,zh-CN,nl,fr,de,hi,id,ja,ko,ms,pt,ru,es,sw,th,tr,ur,vi',
            autoDisplay: false
          }, 'google_translate_element');
        }
      };
      const s = document.createElement('script');
      s.id = 'gt-element-script';
      s.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
      s.async = true;
      document.body.appendChild(s);
    }

    // Ensure cookie is synchronized on page load if saved in localStorage
    const initialLang = getCurrentLang();
    if (initialLang && initialLang !== 'en') {
      // Set cookie on all domain variants so GT picks it up on this page
      setGoogTransCookie(initialLang);
      loadGoogleTranslateScript();
    } else if (initialLang === 'en') {
      // If English is selected, ensure all stale cookies are cleared
      clearAllGoogTransCookies();
    }

    // Toggle dropdown open/close
    toggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      loadGoogleTranslateScript();
      selector.classList.toggle('open');
    });

    // Close dropdown when clicking outside
    document.addEventListener('click', (e) => {
      if (!selector.contains(e.target)) {
        selector.classList.remove('open');
      }
    });

    // Close on Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        selector.classList.remove('open');
      }
    });

    // Build dropdown on load
    buildDropdown();

    // Re-sync UI and force-apply stored language on every page load
    // as soon as Google Translate element renders in the DOM
    let syncAttempts = 0;
    let syncApplied = false;
    const gtCheckInterval = setInterval(() => {
      syncAttempts++;
      const gtCombo = document.querySelector('.goog-te-combo');
      const savedLang = getCurrentLang();

      if (gtCombo) {
        // Only force-apply if we haven't successfully synced yet
        if (!syncApplied && savedLang && savedLang !== 'en') {
          if (gtCombo.value !== savedLang) {
            gtCombo.value = savedLang;
            gtCombo.dispatchEvent(new Event('change'));
          }
          syncApplied = true;
        } else if (!syncApplied && savedLang === 'en') {
          // English selected but GT might have a stale translation active
          if (gtCombo.value && gtCombo.value !== '') {
            gtCombo.value = '';
            gtCombo.dispatchEvent(new Event('change'));
          }
          syncApplied = true;
        }
        buildDropdown();
      }

      // Stop polling after enough attempts
      if (syncAttempts >= 20 || syncApplied) {
        clearInterval(gtCheckInterval);
      }
    }, 400);

    // Safety timeout to stop polling after 15 seconds
    setTimeout(() => clearInterval(gtCheckInterval), 15000);
  })();


  // --- 0. Global Utility Helpers ---
  const escapeHTML = (str) => {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  };

  // Toast Notification System (hoisted as function so it's available everywhere)
  function showToast(message, type = "info") {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    let iconClass = "fa-info-circle";
    if (type === "success") iconClass = "fa-circle-check";
    if (type === "warning") iconClass = "fa-triangle-exclamation";
    if (type === "danger") iconClass = "fa-circle-xmark";
    toast.innerHTML = `<i class="fa-solid ${iconClass}" style="font-size:1.2rem; color:${type === 'success' ? 'var(--success)' : type === 'warning' ? 'var(--accent-yellow)' : type === 'danger' ? 'var(--accent-red)' : 'var(--primary-blue)'}"></i><span>${message}</span>`;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.animation = "toastSlideOut 0.4s ease forwards";
      toast.addEventListener('animationend', () => toast.remove());
    }, 2500);
  }

  // --- 1. Global State & Sample Data ---
  let inquiries = [];
  let blogPosts = [];

  // Sample seed data to showcase the admin dashboard immediately
  const sampleInquiries = [
    {
      timestamp: "2026-05-28 10:15:30",
      companyName: "EuroFood Spices GmbH",
      buyerName: "Dr. Adrian Hoffmann",
      contactNo: "+49 89 2424 553",
      buyerEmail: "a.hoffmann@eurospices.de",
      buyerAddress: "Port of Hamburg, Germany",
      productSelected: "Turmeric Powder (09103030)",
      buyerQuestion: "Looking for an initial trial shipment of 5 Metric Tons (PP Bags). Need Curcumin value guaranteed above 3.8%. Please share phytosanitary specs."
    },
    {
      timestamp: "2026-05-28 12:40:12",
      companyName: "Apex Wellness Corp",
      buyerName: "Sarah Jenkins",
      contactNo: "+1 (212) 555-0198",
      buyerEmail: "sjenkins@apexwellness.com",
      buyerAddress: "New York Port, USA",
      productSelected: "Turmeric Finger Dried (09103020)",
      buyerQuestion: "Interested in contract farming supply. 15 Metric Tons yearly, split in 3 consignments. Requesting Double Polished grade fingers. Please quote CIF New York."
    }
  ];

  // Initialize from LocalStorage
  const loadInquiries = () => {
    try {
      const stored = localStorage.getItem('myexportworld_inquiries');
      if (stored) {
        inquiries = JSON.parse(stored);
      } else {
        // Seed with sample data so it's not empty initially
        inquiries = [...sampleInquiries];
        localStorage.setItem('myexportworld_inquiries', JSON.stringify(inquiries));
      }
    } catch (e) {
      console.error("Failed to parse inquiries from localStorage", e);
      inquiries = [...sampleInquiries];
    }
  };

  loadInquiries();

  // --- Daily Blog Database & Sample Data ---
  const sampleBlogPosts = [
    {
      id: "seed_freight",
      timestamp: "2026-05-29 09:00:00",
      dateFormatted: "May 29, 2026",
      title: "Navigating Ocean Freight: Essential Guide to FCL & LCL Logistics",
      category: "Logistics & Shipping",
      coverImage: "images/blog_freight.webp",
      readTime: "6 min read",
      teaserSummary: "Understand container sizing, FOB vs CIF shipping terms, booking ocean cargo lines, and optimizing transit times for large volume shipments.",
      bodyContent: `<p>For international buyers sourcing bulk raw materials or agricultural products from India, selecting the correct ocean freight mode is the single most critical decision impacting your final landed costs and supply chain predictability. Understanding the operational differences between <strong>Full Container Load (FCL)</strong> and <strong>Less than Container Load (LCL)</strong> shipping ensures your goods arrive on time and under budget.</p>
      
      <h3>FCL vs. LCL: Tactical Decision Parameters</h3>
      <p>FCL refers to shipments where an entire ocean cargo container is reserved exclusively for a single importer's goods. In contrast, LCL pools multiple smaller consignments inside a shared container, billed by the volume (cubic meters) or weight.</p>
      
      <table>
        <thead>
          <tr>
            <th>Operational Factor</th>
            <th>Full Container Load (FCL)</th>
            <th>Less than Container Load (LCL)</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>Typical Volume</strong></td>
            <td>&gt; 15 Cubic Meters (CBM)</td>
            <td>1 to 15 Cubic Meters (CBM)</td>
          </tr>
          <tr>
            <td><strong>Transit Security</strong></td>
            <td>Maximum (Sealed at source port)</td>
            <td>Medium (Frequent handling at CFS)</td>
          </tr>
          <tr>
            <td><strong>Customs Risk</strong></td>
            <td>Low (Cleared as a single unit)</td>
            <td>Higher (Delays on one parcel delays entire container)</td>
          </tr>
          <tr>
            <td><strong>Pricing Model</strong></td>
            <td>Flat rate per container box</td>
            <td>Priced per CBM / Revenue Ton</td>
          </tr>
        </tbody>
      </table>
      
      <h3>Choosing the Right Incoterm: FOB vs. CIF</h3>
      <p>Incoterms define the exact hand-off coordinates where ownership and risks shift from the Indian exporter (My Export World) to the global buyer:</p>
      <ul>
        <li><strong>FOB (Free On Board):</strong> The buyer arranges the sea carrier and assumes marine liability once the cargo crosses the ship's rail at the port of origin (e.g., Nhava Sheva or Mundra Port). FOB gives you total control over ocean routing and rates.</li>
        <li><strong>CIF (Cost, Insurance & Freight):</strong> The exporter books the cargo and pays the freight and transit insurance to the destination port. CIF is highly recommended for newer importers who prefer not to manage sea carriers directly.</li>
      </ul>
      
      <h3>Operational Shipping Checklist for Importers</h3>
      <p>Before booking any container, ensure you run through these three mandatory logistics steps:</p>
      <ol>
        <li>Verify container specifications (20ft standard holds ~28 CBM, 40ft standard holds ~58 CBM, 40ft High Cube holds ~68 CBM).</li>
        <li>Confirm custom port clearance arrangements at your home destination port at least 7 days prior to ship arrival.</li>
        <li>Coordinate container packing specifications with us (e.g., double-polished jumbo bags on heavy-duty wooden pallets, secured with anti-moisture silica gel packets).</li>
      </ol>
      
      <p>At <strong>My Export World</strong>, our specialized logistics desk handles complete export packing, booking with major ocean alliances (Maersk, MSC, CMA CGM), and customs filings inside India, ensuring your transition from NHAVA SHEVA port to your destination port is seamless.</p>`
    },
    {
      id: "seed_finance",
      timestamp: "2026-05-28 14:30:00",
      dateFormatted: "May 28, 2026",
      title: "Securing Trade Payments: A Sourcing Guide to Letters of Credit (L/C)",
      category: "Trade Finance & Laws",
      coverImage: "images/blog_finance.webp",
      readTime: "5 min read",
      teaserSummary: "A comprehensive analysis of Bank compliance, avoiding contract discrepancies, international payment securities, and high-value trade finance.",
      bodyContent: `<p>In high-volume international trade, establishing mutual trust between global buyers and suppliers is crucial. The primary tool utilized by Fortune 500 importers to eliminate payment risk is the <strong>Letter of Credit (L/C)</strong>. When backed by the internationally recognized rules of the <em>ICC Uniform Customs and Practice for Documentary Credits (UCP 600)</em>, an L/C guarantees that your funds are only released when the exact shipment terms are met.</p>
      
      <h3>What is a Documentary Letter of Credit?</h3>
      <p>An L/C is a legally binding undertaking issued by the buyer's bank (the Issuing Bank) to pay the exporter (the Beneficiary) a specified amount, provided the exporter presents complying shipping and customs documents within a strict timeframe. This effectively shifts the credit risk from the corporate buyer to a financial institution.</p>
      
      <h3>Anatomy of a Secure L/C Transaction</h3>
      <p>To ensure a letter of credit is accepted by our banking partners in India, the document must be issued as an <strong>Irrevocable, Confirmed, and At-Sight Letter of Credit</strong>. Let's break down these critical terms:</p>
      <ul>
        <li><strong>Irrevocable:</strong> The terms cannot be modified or cancelled without the explicit consent of the buyer, the exporter, and all participating banks.</li>
        <li><strong>Confirmed:</strong> An Indian bank (or major global bank) adds its independent guarantee to pay the exporter, protecting against any default risk of the issuing bank.</li>
        <li><strong>At Sight:</strong> Payment is triggered immediately upon the presentation of complying documents, rather than at a future maturity date (deferred payment).</li>
      </ul>
      
      <h3>Preventing Document Discrepancies</h3>
      <p>Over 50% of L/C presentations are rejected on the first attempt due to clerical errors. Importers must ensure their purchase contracts perfectly align with the credit instructions. Key details to double-check include:</p>
      <ol>
        <li><strong>Product Descriptions:</strong> The commodity name must match the L/C wording word-for-word. Even minor spelling variations can cause a bank hold.</li>
        <li><strong>HS Codes & Quantities:</strong> Ensure the harmonized tariff codes (e.g. HS Code 09103020 for turmeric fingers) and packaging dimensions match our export invoices.</li>
        <li><strong>Shipping Deadlines:</strong> Ensure "Latest Shipment Date" and "Expiry Date" allow at least 21 days for bank document presentation after container loading.</li>
      </ol>
      
      <p>Our financial advisory desk at <strong>My Export World</strong> has successfully processed hundreds of trade finance instruments. We work closely with leading trade banks like State Bank of India, HDFC Bank, and Citibank to vet L/C drafts prior to formal issuance, securing a clean presentation and on-time shipment for your company.</p>`
    },
    {
      id: "seed_customs",
      timestamp: "2026-05-27 11:15:00",
      dateFormatted: "May 27, 2026",
      title: "Seamless Port Clearance: The Essential Customs Documentation Checklist",
      category: "Customs & Compliance",
      coverImage: "images/blog_customs.webp",
      readTime: "4 min read",
      teaserSummary: "Review the absolute mandatory documentation including phytosanitary clearances, Certificates of Origin, and Bill of Lading requirements.",
      bodyContent: `<p>Entering international waters requires a rigorous paper trail. Whether you are importing into the European Union, the United States, or the GCC region, customs brokers require precise, legally vetted clearances to prevent demurrage charges and port delays. Review this absolute checklist to ensure compliance on your next import consignment.</p>
      
      <h3>The Mandatory Export Documents Checklist</h3>
      <p>To clear customs seamlessly, every shipment of agricultural commodities, spices, or fiber items must be accompanied by these six core documents:</p>
      
      <table>
        <thead>
          <tr>
            <th>Document Name</th>
            <th>Primary Legal Purpose</th>
            <th>Key Features to Verify</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>Bill of Lading (B/L)</strong></td>
            <td>Contract of carriage and document of title</td>
            <td>Must be marked "Clean Shipped on Board" with correct freight markings.</td>
          </tr>
          <tr>
            <td><strong>Commercial Invoice</strong></td>
            <td>Official valuation sheet for duty calculations</td>
            <td>Must clearly specify FOB/CIF terms, payment currency, and HS Codes.</td>
          </tr>
          <tr>
            <td><strong>Packing List (P/L)</strong></td>
            <td>Detailed itemized list of all shipping units</td>
            <td>Includes gross/net weight per bag, pallet details, and batch numbers.</td>
          </tr>
          <tr>
            <td><strong>Certificate of Origin</strong></td>
            <td>Verifies the country where goods were harvested</td>
            <td>Enables preferential tariff rates (e.g. issued by Indian Chambers of Commerce).</td>
          </tr>
          <tr>
            <td><strong>Phytosanitary Certificate</strong></td>
            <td>Biosecurity clearance against pests and diseases</td>
            <td>Issued by Ministry of Agriculture (India) post fumigation. Mandatory for agro-goods.</td>
          </tr>
          <tr>
            <td><strong>Fumigation Certificate</strong></td>
            <td>Proof of chemical/heat disinfection treatment</td>
            <td>Vetted for Methyl Bromide or Phosphine treatment parameters.</td>
          </tr>
        </tbody>
      </table>
      
      <h3>Understanding Phytosanitary & Biosecurity Controls</h3>
      <p>Agricultural imports like Organic Turmeric, Psyllium Husk, and Honey are subject to intensive food safety scrutiny. In the USA, the FDA oversees these controls; in Europe, the European Food Safety Authority (EFSA) enforces strict pesticide residue limits (MRLs). A valid Phytosanitary Certificate guarantees that the product has been inspected and found free from quarantine pests, complying with the biosecurity laws of your importing country.</p>
      
      <h3>Best Practices for a Swift Customs Release</h3>
      <ol>
        <li><strong>Engage a Licensed Customs Broker early:</strong> Share draft documents with your local customs house agent at least 10 days before vessel arrivals.</li>
        <li><strong>Pre-file Import Declarations:</strong> Utilize electronic systems (like US ISF 10+2 filings or EU Import Control System ICS2) to pre-clear shipments prior to vessel docking.</li>
         <li><strong>Ensure Perfect Labeling:</strong> Bag labels must display country of origin, batch numbers, manufacture dates, and net weights matching the packing list exactly.</li>
      </ol>
      
      <p>At <strong>My Export World</strong>, we pride ourselves on a 100% clean port clearance record. We compile all required documentation, execute standard chemical fumigations, and dispatch original courier documents immediately upon vessel sailing, ensuring you never face expensive port storage or delays.</p>`
    },
    {
      id: "seed_spices_demand",
      timestamp: "2026-06-23 10:00:00",
      dateFormatted: "June 23, 2026",
      title: "Sourcing Indian Spices: A Comprehensive Guide to Quality Grades, Global Demand, and Compliance",
      category: "Customs & Compliance",
      coverImage: "images/blog_spices.webp",
      readTime: "5 min read",
      teaserSummary: "Analyze international demand, quality grades, chemical benchmarks (curcumin, volatile oil), and import compliance checklist for Indian spices sourcing.",
      bodyContent: `<p>India has earned its historical title as the 'Spices Bowl of the World' due to its diverse agro-climatic zones producing unmatched flavor profiles and aromatic compounds. Today, international food corporations, retail chains, and spice processors look to partner with a trusted <strong>spices exporter from india</strong> to secure steady raw material streams. Sourcing high-quality agricultural commodities requires navigating complex international quality grades, phytosanitary requirements, and import safety laws.</p>
      
      <h3>Surging Global Demand for Indian Spices</h3>
      <p>As food trends lean toward natural ingredients, clean labels, and functional wellness, the international market relies heavily on a professional <strong>indian spices exporter</strong>. The global supply chain demands high purity and strict technical specifications for key commodities:</p>
      <ul>
        <li><strong>Turmeric (Curcuma longa):</strong> Renowned for high curcumin levels. Sourcing from a verified <strong>turmeric exporter from india</strong> or a <strong>turmeric supplier india</strong> ensures premium active ingredient concentrations for culinary and medicinal uses.</li>
        <li><strong>Cumin Seeds (Jeera):</strong> Highly valued in Gulf nations, Europe, and the Americas. B2B buyers look for a reliable <strong>cumin seeds exporter india</strong> or a dedicated <strong>cumin supplier india</strong> to obtain seeds with high volatile oil content.</li>
        <li><strong>Dry Red Chilli:</strong> From Guntur and other key regions, offering different heat intensities (SHU) and bright red color parameters, typically supplied by a specialized <strong>dry red chilli exporter</strong> or <strong>red chilli exporter india</strong>.</li>
        <li><strong>Psyllium Husk (Isabgol):</strong> A critical dietary fiber for baking, nutraceutical, and digestive wellness products, exported globally by a licensed <strong>psyllium husk exporter india</strong>.</li>
      </ul>
      
      <h3>Critical Quality Standards & Export Grading</h3>
      <p>To pass customs clearance in strict regulatory jurisdictions like the European Union (EFSA) or the United States (FDA), bulk shipments must adhere to precise physical and chemical grading benchmarks. Partnering with a <strong>wholesale spices exporter</strong> or a <strong>bulk spices supplier india</strong> requires verifying these key limits:</p>
      
      <table>
        <thead>
          <tr>
            <th>Commodity Category</th>
            <th>Key Quality Benchmark</th>
            <th>Export Standard / Grade Requirement</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>Turmeric Rhizomes</strong></td>
            <td>Curcumin Value & Polish Grade</td>
            <td>Min 3.5% Curcumin, Double Polished Whole Fingers</td>
          </tr>
          <tr>
            <td><strong>Cumin Seeds (Whole)</strong></td>
            <td>Purity & Sortex Quality</td>
            <td>Min 99.5% Purity (Singapore/Europe/Gulf Cleaned)</td>
          </tr>
          <tr>
            <td><strong>Whole Red Chilli</strong></td>
            <td>Pungency & ASTA Color</td>
            <td>Stemless pods, SHU heat range matching buyer specifications</td>
          </tr>
          <tr>
            <td><strong>Psyllium Husk</strong></td>
            <td>Swell Volume & Purity</td>
            <td>98% - 99% purity levels with high water retention properties</td>
          </tr>
        </tbody>
      </table>
      
      <h3>Regulatory Compliance and Export Logistics Checklist</h3>
      <p>Exporting spices from India involves mandatory compliance frameworks to ensure container consignments clear destination ports without costly demurrage. Buyers should confirm the following documentation with their exporters:</p>
      <ol>
        <li><strong>Spices Board of India Inspections:</strong> Validates batch quality grades, registers authorized exporters, and issues Certificate of Export.</li>
        <li><strong>Phytosanitary Certification:</strong> Mandatory biological clearance ensuring cargo has undergone proper fumigation (Methyl Bromide/Phosphine) to eliminate pests.</li>
        <li><strong>Laboratory Vetting:</strong> Third-party tests (such as SGS or Geo-Chem) certifying that moisture is below 9% (to prevent aflatoxin) and pesticide residues comply with MRLs.</li>
      </ol>
      
      <p>By establishing rigorous quality assurance, mechanical cleaning protocols, and complete export documentation, importing agricultural raw materials from India becomes a seamless and profitable process for global sourcing divisions.</p>`
    },
    {
      id: "seed_turmeric_demand",
      timestamp: "2026-06-23 09:30:00",
      dateFormatted: "June 23, 2026",
      title: "Indian Turmeric: Analyzing Global Demand, Curcumin Quality Standards, and Export Compliance",
      category: "Customs & Compliance",
      coverImage: "images/blog_turmeric.webp",
      readTime: "5 min read",
      teaserSummary: "Analyze international demand, active curcumin grades (Nizamabad, Erode, Alleppey), laboratory checks, and import biosecurity parameters for Indian Turmeric sourcing.",
      bodyContent: `<p>Known as the 'Golden Spice', Indian Turmeric (scientifically named <em>Curcuma longa</em>) is highly sought after across global markets. Renowned for its rich yellow-orange pigment, distinct warm aroma, and high concentration of the active compound curcumin, Indian turmeric represents more than 75% of global turmeric exports. Whether for pharmaceutical applications, functional foods, or culinary spice blending, partnering with a trusted <strong>turmeric exporter from india</strong> or a verified <strong>turmeric supplier india</strong> is essential for sourcing high-grade bulk consignments.</p>
      
      <h3>The Surging Global Demand for Indian Turmeric</h3>
      <p>In recent years, the international demand for turmeric has shifted from simple culinary uses to high-value nutraceutical and cosmetic extraction. Markets in North America, Europe, and the Asia-Pacific region are placing bulk orders with an established <strong>spices exporter from india</strong> or a general <strong>indian spices exporter</strong> due to the unique characteristics of Indian turmeric origins:</p>
      <ul>
        <li><strong>Nizamabad & Sangli Fingers:</strong> Famous for their hard, clean structure, standard curcumin content, and suitability for grinding into fine culinary powder.</li>
        <li><strong>Erode & Salem Curcuma:</strong> Highly regarded for their intense golden color and strong aromatic oil concentrations.</li>
        <li><strong>High-Curcumin Alleppey Turmeric:</strong> The gold standard in international markets, exhibiting curcumin levels exceeding 4.5% to 6.0%, critical for extraction industries.</li>
      </ul>
      
      <h3>Key Quality Grades and Standards for Export Vetting</h3>
      <p>When sourcing from a <strong>wholesale spices exporter</strong> or a <strong>bulk spices supplier india</strong>, turmeric is classified based on active chemical values and physical characteristics. Understanding these trade parameters ensures your shipments comply with strict food safety frameworks:</p>
      
      <table>
        <thead>
          <tr>
            <th>Turmeric Specification Grade</th>
            <th>Curcumin Content</th>
            <th>Physical Characteristics</th>
            <th>Ideal Industry Application</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>Double Polished Fingers (Grade-A)</strong></td>
            <td>3.5% to 5.0%</td>
            <td>Machine cleaned, polished twice, free from visual dirt, high density.</td>
            <td>Culinary packaging, grinding mills, and bulk retail spice mixes.</td>
          </tr>
          <tr>
            <td><strong>Single Polished Fingers</strong></td>
            <td>3.0% to 4.0%</td>
            <td>Polished once, slight rough skin, completely dry.</td>
            <td>Commercial blending and extraction of oleoresins.</td>
          </tr>
          <tr>
            <td><strong>Turmeric Bulbs / Rounds</strong></td>
            <td>3.0% to 4.5%</td>
            <td>Short, rounded shape, clean skin, extremely hard center.</td>
            <td>High-yield industrial grinding and colorant extraction.</td>
          </tr>
        </tbody>
      </table>
      
      <h3>Essential Regulatory Compliance and Import Security</h3>
      <p>To avoid customs rejections at destination ports, importers must ensure that their cargo matches strict biosecurity standards. Leading Indian exporters follow a rigorous checklist:</p>
      <ol>
        <li><strong>Pesticide Residue Limits:</strong> Compliance with the Maximum Residue Limits (MRLs) set by importing food authorities (like the FDA or EFSA) is mandatory.</li>
        <li><strong>Moisture Control:</strong> Maintaining moisture below 9% to 10% prevents mold formation and guarantees that curcumin values remain stable during ocean transit.</li>
        <li><strong>Phytosanitary & Fumigation Clearance:</strong> Biosecurity certification proving that the consignment has been chemically treated (with Methyl Bromide or Phosphine) to eliminate quarantine pests.</li>
      </ol>
      
      <p>By establishing direct sourcing pipelines from farms to sorting facilities, modern exporters ensure that whole turmeric fingers and ground turmeric powder maintain their high potency, culinary value, and chemical integrity throughout the global shipping journey.</p>`
    },
    {
      id: "seed_cumin_demand",
      timestamp: "2026-06-23 09:00:00",
      dateFormatted: "June 23, 2026",
      title: "Sourcing Premium Cumin Seeds: Global Demand, Quality Grades, and Export Regulations",
      category: "Customs & Compliance",
      coverImage: "images/blog_cumin.webp",
      readTime: "5 min read",
      teaserSummary: "Analyze international demand, quality grades (Singapore, Europe, Gulf), Sortex cleaning, pesticide limits, and import compliance for Indian Cumin (Jeera) sourcing.",
      bodyContent: `<p>Known as one of the most essential commodities in the international spice trade, Cumin (scientifically named <em>Cuminum cyminum</em>) or <strong>Jeera</strong> is prized globally for its warm, earthy aroma and culinary versatility. As food safety norms tighten across Europe, North America, and the Middle East, understanding the key quality grades, processing specifications, and trade regulations is crucial for anyone engaging with a <strong>cumin seeds exporter india</strong> or a general <strong>indian spices exporter</strong>.</p>
      
      <h3>The Surge in Global Demand for Cumin</h3>
      <p>India produces over 70% of the world's cumin, with Gujarat and Rajasthan serving as the primary cultivation hubs. Sourcing from a reliable <strong>cumin supplier india</strong> has become vital for international food processors, spice blenders, and pharmaceutical manufacturers. The demand is divided into two primary formats:</p>
      <ul>
        <li><strong>Whole Cumin Seeds (Jeera):</strong> Procured in bulk for roasting, oil extraction, and direct spice packaging.</li>
        <li><strong>Ground Cumin Powder:</strong> Widely used in spice mixes, curry powders, and seasoning blends, typically sourced from a certified <strong>cumin powder exporter india</strong>.</li>
      </ul>
      
      <h3>Critical Quality Grades and Sourcing Standards</h3>
      <p>When dealing with a <strong>wholesale spices exporter</strong> or a <strong>bulk spices supplier india</strong>, the cumin seeds are classified by purity levels and processing methods. Sourcing the right grade depends on the buyer's regional import regulations and end-use application:</p>
      
      <table>
        <thead>
          <tr>
            <th>Quality Grade</th>
            <th>Purity Level</th>
            <th>Key Characteristics</th>
            <th>Typical Market Application</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>Singapore Quality</strong></td>
            <td>99% Purity</td>
            <td>Machine cleaned, minor extraneous matter allowed.</td>
            <td>Standard grade for general spice grinding and blending.</td>
          </tr>
          <tr>
            <td><strong>Europe Quality</strong></td>
            <td>99.5% Purity</td>
            <td>Machine cleaned and Sortex-purified. Lower moisture limit.</td>
            <td>Strict compliance with EU pesticide and residue regulations.</td>
          </tr>
          <tr>
            <td><strong>Gulf Quality</strong></td>
            <td>99.9% Purity</td>
            <td>Double Sortex cleaned, bold uniform seeds, zero dust.</td>
            <td>Premium retail packing and direct culinary application in Middle East.</td>
          </tr>
        </tbody>
      </table>
      
      <h3>Essential Import/Export Regulations and Certifications</h3>
      <p>For smooth port clearance, a top-tier <strong>jeera exporter india</strong> must ensure compliance with international food safety frameworks. Sourcing advisors recommend verifying the following documents before container sealing:</p>
      <ol>
        <li><strong>Phytosanitary Certification:</strong> Issued by the Ministry of Agriculture in India, certifying that the cargo has been fumigated (using Methyl Bromide or Phosphine) and is free from pests.</li>
        <li><strong>Sortex Cleaning and Moisture Control:</strong> Cumin cargo must maintain moisture levels below 9% to prevent mold formation and aflatoxin development during long ocean transits.</li>
        <li><strong>Pesticide Residue Analysis:</strong> Vetted reports ensuring compliance with the maximum residue limits (MRLs) set by the destination country's food safety agency (such as FDA or EFSA).</li>
      </ol>
      
      <p>By prioritizing stringent quality control, Sortex purity, and transparent trade documentation, sourcing cumin seeds or cumin powder from India can be a highly successful commercial venture. Partnering with experienced operators who understand the technicalities of export logistics ensures that your bulk consignments arrive on time and fully compliant with local import standards.</p>`
    },
    {
      id: "seed_psyllium_demand",
      timestamp: "2026-06-23 08:30:00",
      dateFormatted: "June 23, 2026",
      title: "Psyllium Husk: Global Demand for Dietary Fiber, Purity Grades, and Export Quality Standards",
      category: "Customs & Compliance",
      coverImage: "images/blog_psyllium.webp",
      readTime: "5 min read",
      teaserSummary: "Examine the rising global request for psyllium soluble fiber, technical purity levels (95%-99%), swell parameters, and FDA/EU food safety compliance checks.",
      bodyContent: `<p>Psyllium Husk (scientifically known as <em>Plantago ovata</em>) or <strong>Isabgol</strong> is a natural, soluble dietary fiber widely used in the global food, baking, and pharmaceutical industries. India is the undisputed world leader in psyllium production, accounting for over 85% of total global exports. As consumer preference shifts toward gut health, high-fiber diets, and organic gluten-free food options, sourcing from a verified <strong>psyllium husk exporter india</strong> or a reliable <strong>psyllium husk supplier india</strong> is highly strategic for B2B buyers.</p>
      
      <h3>Surging Global Demand for Psyllium Husk and Powder</h3>
      <p>Importers in North America, Europe, and the Asia-Pacific region place large bulk orders with a professional <strong>spices exporter from india</strong> or a general <strong>indian spices exporter</strong>. The application of psyllium spans multiple sectors:</p>
      <ul>
        <li><strong>Gluten-Free Baking:</strong> Psyllium husk binds moisture, serving as a critical texture enhancer in gluten-free breads, pastries, and health foods.</li>
        <li><strong>Nutraceuticals & Dietary Supplements:</strong> Highly valued as a natural laxative and colon cleanser due to its exceptional swelling properties.</li>
        <li><strong>Animal Feed:</strong> Used in specialized equine and pet foods to promote digestive health.</li>
      </ul>
      
      <h3>Key Quality Grades and Swelling Indexes</h3>
      <p>When procuring from a <strong>wholesale spices exporter</strong> or a <strong>bulk spices supplier india</strong>, psyllium is graded based on purity level (percentage of actual husk relative to seed debris and light stuff) and swelling volume:</p>
      
      <table>
        <thead>
          <tr>
            <th>Purity Grade</th>
            <th>Swelling Volume</th>
            <th>Physical Characteristics</th>
            <th>Typical Application</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>99% Purity (Super Premium)</strong></td>
            <td>Min 40 ml / gram</td>
            <td>Pure white-cream color, minimal heavy seeds or insect debris.</td>
            <td>Pharmaceutical tablets, capsule formulations, and premium health drinks.</td>
          </tr>
          <tr>
            <td><strong>98% Purity</strong></td>
            <td>Min 35 ml / gram</td>
            <td>Slightly off-white, very low extraneous matter.</td>
            <td>Baking industry, bulk food processing, and fiber fortification.</td>
          </tr>
          <tr>
            <td><strong>95% Purity (Industrial Grade)</strong></td>
            <td>Min 30 ml / gram</td>
            <td>Slightly darker shade, containing minor seed coat fragments.</td>
            <td>Animal feed formulations and general industrial binding applications.</td>
          </tr>
        </tbody>
      </table>
      
      <h3>Regulatory Compliance and Export Quality Controls</h3>
      <p>To navigate customs clearance seamlessly, a top-tier <strong>isabgol exporter india</strong> must adhere to rigorous biosecurity parameters during processing and container stuffing:</p>
      <ol>
        <li><strong>Extraneous Matter & Heavy Metals:</strong> Strict testing is conducted to ensure zero contamination from soil, sand, or heavy metals during field harvest and milling.</li>
        <li><strong>Fumigation and Pest Control:</strong> Consignments must undergo methyl bromide or phosphine fumigation, backed by a Phytosanitary Certificate.</li>
        <li><strong>Moisture & Microbiology:</strong> Moisture must be kept below 10% with zero Salmonella or E. coli counts, verified by ISO 22000 and HACCP certified lab checks.</li>
      </ol>
      
      <p>By implementing advanced sorting, gravity separation, and pneumatic cleaning technologies, modern Indian processors deliver high-purity psyllium husk and powder that reliably comply with global import laws and strict sanitary regulations.</p>`
    },
    {
      id: "seed_chilli_demand",
      timestamp: "2026-06-23 08:00:00",
      dateFormatted: "June 23, 2026",
      title: "Dry Red Chilli Sourcing: Analyzing Global Market Demand, ASTA Color, and Export Compliance",
      category: "Customs & Compliance",
      coverImage: "images/blog_chilli.webp",
      readTime: "5 min read",
      teaserSummary: "Analyze global red chilli varieties (Guntur Teja, Sannam, Byadagi), pungency parameters, ASTA color values, mycotoxin controls, and customs standards.",
      bodyContent: `<p>Dry Red Chilli (scientifically classified as <em>Capsicum annuum</em>) is one of the most widely traded spice commodities in the world. As the largest producer, consumer, and exporter of chillies globally, India—particularly the Guntur region in Andhra Pradesh—serves as the main sourcing hub. Sourcing chillies requires deep understanding of varieties, heat levels (measured in Scoville Heat Units, SHU), color values (measured by ASTA standards), and stringent food safety protocols enforced by a professional <strong>red chilli exporter india</strong> or a general <strong>spices exporter from india</strong>.</p>
      
      <h3>Surging Global Demand for Dry Red Chilli</h3>
      <p>From hot sauces and spice blends to food color extraction (paprika oleoresin) and pharmaceutical capsicums, the demand for Indian chillies is immense. B2B buyers regularly collaborate with a trusted <strong>dry red chilli exporter</strong> or a <strong>bulk spices supplier india</strong> to procure specific varieties:</p>
      <ul>
        <li><strong>Teja (S17) Chilli:</strong> Highly popular in East Asia and South America for its intense heat level (75,000 to 100,000 SHU) and pungent aroma.</li>
        <li><strong>Sannam (S4) Chilli:</strong> A medium-heat variety (18,000 to 22,000 SHU) widely used in general spice grinding and culinary mixes.</li>
        <li><strong>Byadagi Chilli:</strong> Famous for its deep red color value (150 to 200 ASTA) and low pungency, highly preferred for natural food coloring extraction.</li>
      </ul>
      
      <h3>Key Quality Grades and Standards for Sourcing</h3>
      <p>For smooth processing and global trade, a professional <strong>wholesale spices exporter</strong> classifies chillies based on moisture content, stem presence, and physical defects:</p>
      
      <table>
        <thead>
          <tr>
            <th>Quality Grade</th>
            <th>Pungency (SHU)</th>
            <th>Color Value (ASTA)</th>
            <th>Key Features</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>Stemless Grade-A</strong></td>
            <td>Varies by variety</td>
            <td>Min 100 ASTA</td>
            <td>Completely stemless, sun-dried, zero mold, low broken percentage.</td>
          </tr>
          <tr>
            <td><strong>With Stem Grade-A</strong></td>
            <td>Varies by variety</td>
            <td>Min 95 ASTA</td>
            <td>Intact stems, uniform size, bright red skin, thoroughly cleaned.</td>
          </tr>
          <tr>
            <td><strong>Red Chilli Powder</strong></td>
            <td>Varies by blend</td>
            <td>Standardized</td>
            <td>Hygienically milled, Sortex-cleaned before grinding, 100% pure.</td>
          </tr>
        </tbody>
      </table>
      
      <h3>Aflatoxin, Ochratoxin, and Customs compliance</h3>
      <p>Dry red chilli is a sensitive agro-commodity. For successful port clearance in strict markets like the USA and the European Union, a certified <strong>red chilli powder exporter india</strong> or general exporter must verify these parameters:</p>
      <ol>
        <li><strong>Mycotoxin Controls:</strong> Strict checks for Aflatoxin and Ochratoxin-A are mandatory, as moisture levels must be maintained below 11% to prevent fungal development.</li>
        <li><strong>Sudan Dye Testing:</strong> Consignments must be certified free from unauthorized chemical dyes (like Sudan I-IV) through accredited laboratory testing.</li>
        <li><strong>Phytosanitary Certification:</strong> Official bio-clearance and fumigation certificate stating the cargo is free from storage pests.</li>
      </ol>
      
      <p>By choosing direct farm-sourcing, mechanical washing, drying, and Sortex cleaning, Indian chilli exporters consistently meet the technical specifications and safety standards required by global spice mills and food manufacturers.</p>`
    }
  ];

  // --- 9. Dynamic Daily Blog & Publisher Engine ---
  let currentBlogPost = null;

  function getBlogElements() {
    return {
      blogGrid: document.getElementById('blogCardGrid'),
      blogSingleView: document.getElementById('blogSingleView'),
      blogArticleContent: document.getElementById('blogArticleContent'),
      btnBlogBack: document.getElementById('btnBlogBack')
    };
  }

  function renderBlogGrid(filterCategory = 'all') {
    const { blogGrid } = getBlogElements();
    if (!blogGrid) return;
    blogGrid.innerHTML = '';

    const filtered = (blogPosts || []).filter(post => {
      if (!post || !post.category) return false;
      if (filterCategory === 'all') return true;
      return post.category.toLowerCase() === filterCategory.toLowerCase();
    });

    if (filtered.length === 0) {
      blogGrid.innerHTML = `
        <div style="grid-column: span 3; text-align: center; padding: 4rem 2rem; background: var(--bg-card); border-radius: var(--radius-md); border: 1px dashed var(--border-light);">
          <i class="fa-solid fa-feather-pointed" style="font-size: 3rem; color: var(--text-muted); margin-bottom: 1.5rem;"></i>
          <h4 style="font-size: 1.4rem; color: var(--primary-blue-dark); margin-bottom: 0.5rem;">No Articles Posted Yet</h4>
          <p style="color: var(--text-muted);">Check back soon or publish an insight from the Administrative Desk.</p>
        </div>
      `;
      return;
    }

    filtered.forEach(post => {
      const card = document.createElement('div');
      card.className = 'blog-card';

      let badgeClass = 'badge-logistics';
      if (post.category && post.category.includes('Customs')) badgeClass = 'badge-customs';
      if (post.category && (post.category.includes('Finance') || post.category.includes('Laws'))) badgeClass = 'badge-finance';

      card.innerHTML = `
        <div class="blog-card-img-wrapper">
          <img src="${escapeHTML(post.thumbnailImage || post.coverImage)}" alt="${escapeHTML(post.title)}" title="${escapeHTML(post.title)}" loading="lazy" width="400" height="260" class="blog-card-img" onerror="this.src='images/blog_freight.webp';">
        </div>
        <div class="blog-card-body">
          <div class="blog-card-meta">
            <span class="blog-category-badge ${badgeClass}">${escapeHTML(post.category)}</span>
            <span><i class="fa-regular fa-clock"></i> ${escapeHTML(post.readTime)}</span>
          </div>
          <h3 class="blog-card-title">${escapeHTML(post.title)}</h3>
          <p class="blog-card-summary">${escapeHTML(post.teaserSummary)}</p>
          <div class="blog-card-footer">
            <span style="font-size: 0.85rem; color: var(--text-muted); font-weight: 500;">
              <i class="fa-regular fa-calendar-days" style="margin-right: 0.3rem;"></i> ${escapeHTML(post.dateFormatted || 'Recent')}
            </span>
            <span class="blog-read-more">Read Insight <i class="fa-solid fa-arrow-right"></i></span>
          </div>
        </div>
      `;

      card.addEventListener('click', () => {
        currentBlogPost = post;
        openArticleReader(post);
        window.location.hash = 'blog-article';
      });
      blogGrid.appendChild(card);
    });
  }

  function openArticleReader(post) {
    const { blogGrid, blogSingleView, blogArticleContent } = getBlogElements();
    if (!blogGrid || !blogSingleView || !blogArticleContent || !post) return;

    blogGrid.style.display = 'none';
    blogSingleView.style.display = 'block';

    let badgeClass = 'badge-logistics';
    if (post.category && post.category.includes('Customs')) badgeClass = 'badge-customs';
    if (post.category && (post.category.includes('Finance') || post.category.includes('Laws'))) badgeClass = 'badge-finance';

    blogArticleContent.innerHTML = `
      <div class="blog-article-header">
        <div class="blog-article-meta">
          <span class="blog-category-badge ${badgeClass}">${escapeHTML(post.category)}</span>
          <span style="color: var(--text-muted); font-size: 0.9rem;"><i class="fa-regular fa-calendar-days"></i> Published: ${escapeHTML(post.dateFormatted || 'Recent')}</span>
          <span style="color: var(--text-muted); font-size: 0.9rem;"><i class="fa-regular fa-clock"></i> Estimated Read: ${escapeHTML(post.readTime)}</span>
        </div>
        <h1 class="blog-article-title">${escapeHTML(post.title)}</h1>
      </div>

      <div class="blog-article-cover-wrapper">
        <img src="${escapeHTML(post.coverImage)}" alt="${escapeHTML(post.title)}" width="800" height="450" class="blog-article-cover" onerror="this.src='images/blog_freight.webp';">
      </div>

      <div class="blog-article-content">
        ${post.bodyContent}
      </div>

      <div class="blog-cta-card">
        <div class="blog-cta-info">
          <h4>Procure Premium Spices & Husks</h4>
          <p>Ready to source internationally with 100% logistics, compliance, and payment security? Connect directly with our sourcing advisors to get a custom commercial quote.</p>
        </div>
        <div class="blog-cta-action">
          <button class="btn btn-primary" id="btnBlogCtaInquire" style="background: var(--accent-yellow); border-color: var(--accent-yellow); color: var(--primary-blue-dark); font-weight: 700;">
            <i class="fa-solid fa-paper-plane"></i> Start Sourcing Proposal
          </button>
        </div>
      </div>
    `;

    const btnBlogCtaInquire = document.getElementById('btnBlogCtaInquire');
    if (btnBlogCtaInquire) {
      btnBlogCtaInquire.addEventListener('click', () => {
        const productDropdown = document.getElementById('productSelected');
        if (productDropdown) {
          productDropdown.value = "General Sourcing / Logistics Request";
        }
        window.location.hash = 'inquiry';
        showToast("Welcome to Sourcing Center", "success");
      });
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderBlogFilters() {
    const filterToolbar = document.querySelector('.blog-filter-toolbar');
    if (!filterToolbar) return;

    const categories = new Set(["Logistics & Shipping", "Customs & Compliance", "Trade Finance & Laws"]);
    (blogPosts || []).forEach(post => {
      if (post && post.category && !categories.has(post.category)) {
        categories.add(post.category);
      }
    });

    filterToolbar.innerHTML = '<button class="blog-filter-btn active" data-blog-category="all">All Insights</button>';
    categories.forEach(cat => {
      const btn = document.createElement('button');
      btn.className = 'blog-filter-btn';
      btn.setAttribute('data-blog-category', cat);
      btn.textContent = cat;
      filterToolbar.appendChild(btn);
    });

    const newFilterButtons = filterToolbar.querySelectorAll('.blog-filter-btn');
    newFilterButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        newFilterButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const cat = btn.getAttribute('data-blog-category');
        renderBlogGrid(cat);
      });
    });
  }

  const sortBlogPosts = (postsArray) => {
    if (!Array.isArray(postsArray)) return [];
    return postsArray.sort((a, b) => {
      const timeA = new Date(a.timestamp || a.isoDate || 0).getTime();
      const timeB = new Date(b.timestamp || b.isoDate || 0).getTime();
      return timeB - timeA;
    });
  };

  const ensureTodayPost = (postsList) => {
    if (!Array.isArray(postsList)) postsList = [];
    if (typeof AutoBlogEngine !== 'undefined') {
      const todayPost = AutoBlogEngine.generateOfficialPost(new Date());
      const hasToday = postsList.some(p => p && (p.isoDate === todayPost.isoDate || (p.timestamp && p.timestamp.startsWith(todayPost.isoDate))));
      if (!hasToday) {
        postsList.unshift(todayPost);
      }
    }
    return sortBlogPosts(postsList);
  };

  const loadBlogPosts = () => {
    const deleted = JSON.parse(localStorage.getItem('myexportworld_deleted_blogs') || '[]');

    // 1. Synchronous instant initialization (0ms render)
    try {
      const stored = localStorage.getItem('myexportworld_blog_posts');
      if (stored) {
        blogPosts = ensureTodayPost(JSON.parse(stored).filter(p => !deleted.includes(p.id)));
      } else {
        blogPosts = ensureTodayPost(sampleBlogPosts.filter(p => !deleted.includes(p.id)));
      }
    } catch (e) {
      blogPosts = ensureTodayPost(sampleBlogPosts.filter(p => !deleted.includes(p.id)));
    }

    // Render grid immediately on load
    renderBlogFilters();
    renderBlogGrid('all');

    // 2. Asynchronous Firestore background sync
    if (db) {
      db.collection('blog_posts').onSnapshot(snapshot => {
        const currentDeleted = JSON.parse(localStorage.getItem('myexportworld_deleted_blogs') || '[]');
        const postsMap = new Map();
        sampleBlogPosts.filter(p => !currentDeleted.includes(p.id)).forEach(sp => postsMap.set(sp.id, sp));

        if (snapshot && !snapshot.empty) {
          snapshot.docs.forEach(doc => {
            if (!currentDeleted.includes(doc.id)) {
              postsMap.set(doc.id, { id: doc.id, ...doc.data() });
            }
          });
        }

        const mergedPosts = Array.from(postsMap.values());
        blogPosts = ensureTodayPost(mergedPosts);

        try {
          localStorage.setItem('myexportworld_blog_posts', JSON.stringify(blogPosts));
        } catch (e) {}
        renderBlogFilters();
        renderBlogGrid('all');
      }, err => {
        console.error("Firestore blog posts sync error:", err);
      });
    }
  };

  loadBlogPosts();

  // Execute Daily Auto Blog Check (100% Free Auto Publisher)
  if (typeof AutoBlogEngine !== 'undefined') {
    AutoBlogEngine.checkAndPublishDailyPost(db).then(todayPost => {
      try {
        const stored = localStorage.getItem('myexportworld_blog_posts');
        if (stored) blogPosts = ensureTodayPost(JSON.parse(stored));
        else if (todayPost) blogPosts = ensureTodayPost([todayPost, ...sampleBlogPosts]);
      } catch (e) {}
      renderBlogFilters();
      renderBlogGrid('all');
    }).catch(err => console.error("Auto blog engine error:", err));
  }

  // --- 8. Dynamic Products Database & Loader ---
  let products = [];

  const sampleProducts = [
    // --- 1. Turmeric ---
    {
      id: "prod_turmeric_finger",
      title: "Dried Turmeric Finger",
      hsCode: "09103020",
      category: "turmeric",
      badge: "Double Polished",
      image: "images/turmeric_finger.webp",
      description: "Premium quality dried whole turmeric rhizomes, double polished to yield bright yellow-gold skin. Min 3.5% Curcumin.",
      specs: [
        { name: "Curcumin", value: "Min 3.5%" },
        { name: "Origin", value: "Nizamabad / Sangli, India" },
        { name: "Packing", value: "25 / 50 kg PP Bags" },
        { name: "Purity", value: "Min 99%" },
        { name: "Moisture", value: "Max 10%" }
      ]
    },
    {
      id: "prod_turmeric_powder",
      title: "Turmeric Powder",
      hsCode: "09103030",
      category: "turmeric",
      badge: "Ultra-Fine Ground",
      image: "images/turmeric_powder.webp",
      description: "Pure ground turmeric spice, processed under hygienic conditions to preserve active aroma and essential oils.",
      specs: [
        { name: "Curcumin", value: "Min 3.8%" },
        { name: "Origin", value: "Erode / Nizamabad, India" },
        { name: "Mesh Size", value: "60 - 80 mesh" },
        { name: "Purity", value: "100% Pure, No Additives" },
        { name: "Moisture", value: "Max 9%" }
      ]
    },

    // --- 2. Psyllium ---
    {
      id: "prod_psyllium_husk",
      title: "Psyllium Husk Whole",
      hsCode: "12119032",
      category: "psyllium",
      badge: "99% Ultra-Pure",
      image: "images/psyllium_husk.webp",
      description: "Premium whole seed husks of Plantago ovata, serving as an exceptional soluble dietary fiber.",
      specs: [
        { name: "Purity Grade", value: "99% (Swell Index 45ml/g)" },
        { name: "Origin", value: "Gujarat / Rajasthan, India" },
        { name: "Packing", value: "15 / 25 kg Paper Bags" },
        { name: "Swell Volume", value: "Min 40 ml / gram" },
        { name: "Light Stuff", value: "Max 1%" }
      ]
    },
    {
      id: "prod_psyllium_powder",
      title: "Psyllium Husk Powder",
      hsCode: "12119033",
      category: "psyllium",
      badge: "Milled Fiber",
      image: "images/psyllium_powder.webp",
      description: "Fine ground psyllium husk powder, ideal for easy blending into dietary supplements and bakery products.",
      specs: [
        { name: "Purity Grade", value: "98% (40-60 mesh)" },
        { name: "Origin", value: "Gujarat, India" },
        { name: "Packing", value: "25 kg Multi-layer Paper Bags" },
        { name: "Mesh Size", value: "40 - 100 mesh" },
        { name: "Swell Volume", value: "Min 35 ml / gram" }
      ]
    },

    // --- 3. Cumin ---
    {
      id: "prod_cumin_seeds",
      title: "Cumin Seeds",
      hsCode: "09093120",
      category: "cumin",
      badge: "Sortex Cleaned",
      image: "images/cumin_seeds.webp",
      description: "Premium grade machine-cleaned and Sortex-purified dry cumin seeds.",
      specs: [
        { name: "Purity", value: "Min 99%" },
        { name: "Origin", value: "Gujarat / Rajasthan, India" },
        { name: "Packing", value: "25 / 50 kg Jute Bags" },
        { name: "Extraneous Matter", value: "Max 1%" },
        { name: "Moisture", value: "Max 9%" }
      ]
    },
    {
      id: "prod_cumin_powder",
      title: "Cumin Powder",
      hsCode: "09093200",
      category: "cumin",
      badge: "Aromatic Ground",
      image: "images/cumin_powder.webp",
      description: "Pure ground cumin spice, milled under cold processing to preserve natural volatile oils.",
      specs: [
        { name: "Volatile Oil", value: "Min 1.5%" },
        { name: "Origin", value: "Gujarat, India" },
        { name: "Mesh Size", value: "50 - 60 mesh" },
        { name: "Purity", value: "100% Pure, No Additives" },
        { name: "Moisture", value: "Max 8%" }
      ]
    },

    // --- 4. Red Chilli ---
    {
      id: "prod_red_chilli",
      title: "Dry Red Chilli",
      hsCode: "09042211",
      category: "chilli",
      badge: "Stemless Grade-A",
      image: "images/chilli_whole.webp",
      description: "Premium sun-dried stemless red chilli pods featuring deep color and pungency rating.",
      specs: [
        { name: "Variety", value: "Guntur S17 / Teja" },
        { name: "Origin", value: "Andhra Pradesh, India" },
        { name: "Pungency", value: "75,000 - 100,000 SHU" },
        { name: "Color Value", value: "Min 100 ASTA" },
        { name: "Moisture", value: "Max 11%" }
      ]
    },
    {
      id: "prod_chilli_powder",
      title: "Red Chilli Powder",
      hsCode: "09042212",
      category: "chilli",
      badge: "Vibrant Pungent",
      image: "images/chilli_powder.webp",
      description: "Finely ground premium red chilli powder, delivering consistent heat and rich red coloring.",
      specs: [
        { name: "Pungency", value: "60,000 - 80,000 SHU" },
        { name: "Origin", value: "Guntur, India" },
        { name: "Packing", value: "20 / 25 kg PP Bags" },
        { name: "Purity", value: "100% Natural" },
        { name: "Moisture", value: "Max 9.5%" }
      ]
    },

    // --- 5. Cardamom ---
    {
      id: "prod_cardamom_whole",
      title: "Cardamom (Whole Green Pods)",
      hsCode: "09083110",
      category: "cardamom",
      badge: "Bold Green Pods",
      image: "images/cardamom_whole.webp",
      description: "Handpicked premium green cardamom pods with intense aroma and high essential oil content.",
      specs: [
        { name: "Grade", value: "7mm - 8mm Bold" },
        { name: "Volatile Oil", value: "Min 6.0%" },
        { name: "Origin", value: "Idukki, Kerala, India" },
        { name: "Packing", value: "10 / 25 kg Bags" },
        { name: "Moisture", value: "Max 10%" }
      ]
    },
    {
      id: "prod_cardamom_powder",
      title: "Cardamom Powder",
      hsCode: "09083200",
      category: "cardamom",
      badge: "Aromatic Ground",
      image: "images/cardamom_powder.webp",
      description: "Freshly ground pure cardamom spice, milled from whole green pods to retain volatile aroma.",
      specs: [
        { name: "Mesh Size", value: "50 - 60 mesh" },
        { name: "Origin", value: "Kerala, India" },
        { name: "Packing", value: "10 / 25 kg Foil Bags" },
        { name: "Purity", value: "100% Pure, No Additives" },
        { name: "Moisture", value: "Max 9%" }
      ]
    },

    // --- 6. Black Pepper ---
    {
      id: "prod_black_pepper_whole",
      title: "Black Pepper (Whole Seeds)",
      hsCode: "09041110",
      category: "black_pepper",
      badge: "Tellicherry / MG1",
      image: "images/black_pepper.webp",
      description: "Sun-dried whole black peppercorns harvested from Kerala's Malabar coast. High piperine pungency.",
      specs: [
        { name: "Density", value: "550 - 600 g/l" },
        { name: "Piperine", value: "Min 4.5%" },
        { name: "Origin", value: "Malabar / Kerala, India" },
        { name: "Packing", value: "25 / 50 kg PP Bags" },
        { name: "Moisture", value: "Max 11%" }
      ]
    },
    {
      id: "prod_black_pepper_powder",
      title: "Black Pepper Powder",
      hsCode: "09041200",
      category: "black_pepper",
      badge: "Pure Ground Pepper",
      image: "images/black_pepper_powder.webp",
      description: "Finely ground pure black pepper powder delivering sharp pungency and rich woody aroma.",
      specs: [
        { name: "Piperine", value: "Min 4.0%" },
        { name: "Mesh Size", value: "40 - 60 mesh" },
        { name: "Origin", value: "Kerala, India" },
        { name: "Packing", value: "20 / 25 kg Bags" },
        { name: "Moisture", value: "Max 10%" }
      ]
    },

    // --- 7. Ajwain ---
    {
      id: "prod_ajwain_seeds",
      title: "Ajwain (Carom Seeds Whole)",
      hsCode: "09109914",
      category: "ajwain",
      badge: "Sortex Cleaned",
      image: "images/ajwain_seeds.webp",
      description: "Machine-cleaned aromatic Carom seeds rich in essential thymol oils and medicinal warmth.",
      specs: [
        { name: "Thymol Content", value: "Min 3.5%" },
        { name: "Purity", value: "Min 99%" },
        { name: "Origin", value: "Gujarat / Rajasthan, India" },
        { name: "Packing", value: "25 kg Jute Bags" },
        { name: "Moisture", value: "Max 9%" }
      ]
    },
    {
      id: "prod_ajwain_powder",
      title: "Ajwain (Carom Seeds) Powder",
      hsCode: "09109990",
      category: "ajwain",
      badge: "Herbal Ground",
      image: "images/ajwain_powder.webp",
      description: "Hygienically milled pure Carom seed powder, retaining active essential oil and pungent aroma.",
      specs: [
        { name: "Thymol Value", value: "High Potency" },
        { name: "Origin", value: "Gujarat, India" },
        { name: "Packing", value: "20 / 25 kg Bags" },
        { name: "Purity", value: "100% Natural" },
        { name: "Moisture", value: "Max 8.5%" }
      ]
    },

    // --- 8. Curry Leaves ---
    {
      id: "prod_curry_leaves_crushed",
      title: "Crushed Curry Leaves",
      hsCode: "09109929",
      category: "curry_leaves",
      badge: "Shade Dried",
      image: "images/curry_leaves_crushed.webp",
      description: "Shade-dried crushed green curry leaves, preserving natural green color and pungent herbal aroma.",
      specs: [
        { name: "Process", value: "Low-Temp Shade Dried" },
        { name: "Color", value: "Deep Natural Green" },
        { name: "Origin", value: "Tamil Nadu / Andhra, India" },
        { name: "Packing", value: "15 / 25 kg Bags" },
        { name: "Moisture", value: "Max 8%" }
      ]
    },
    {
      id: "prod_curry_leaves_powder",
      title: "Crushed Curry Leaves Powder",
      hsCode: "09109990",
      category: "curry_leaves",
      badge: "Micro-Fine Powder",
      image: "images/curry_leaves_powder.webp",
      description: "Fine ground curry leaf powder, rich in natural antioxidants and essential culinary aroma.",
      specs: [
        { name: "Mesh Size", value: "60 - 80 mesh" },
        { name: "Color", value: "Natural Green" },
        { name: "Origin", value: "South India" },
        { name: "Packing", value: "15 / 25 kg Foil Bags" },
        { name: "Moisture", value: "Max 7.5%" }
      ]
    },

    // --- 9. Clove ---
    {
      id: "prod_clove_whole",
      title: "Clove (Whole Cloves)",
      hsCode: "09071000",
      category: "clove",
      badge: "Handpicked Headed",
      image: "images/clove_whole.webp",
      description: "Sun-dried whole cloves with intact heads, rich in natural eugenol oil and warming aroma.",
      specs: [
        { name: "Eugenol Content", value: "Min 15% - 18%" },
        { name: "Head Intactness", value: "Min 95%" },
        { name: "Origin", value: "Kerala / Tamil Nadu, India" },
        { name: "Packing", value: "10 / 25 kg Bags" },
        { name: "Moisture", value: "Max 10%" }
      ]
    },
    {
      id: "prod_clove_powder",
      title: "Clove Powder",
      hsCode: "09072000",
      category: "clove",
      badge: "High Oil Ground",
      image: "images/clove_powder.webp",
      description: "Finely milled pure clove powder delivering concentrated eugenol aroma and warm spicy pungency.",
      specs: [
        { name: "Eugenol Value", value: "Min 14%" },
        { name: "Mesh Size", value: "40 - 60 mesh" },
        { name: "Origin", value: "India" },
        { name: "Packing", value: "20 kg Foil-Lined Bags" },
        { name: "Moisture", value: "Max 9%" }
      ]
    },

    // --- 10. Mustard ---
    {
      id: "prod_mustard_seeds",
      title: "Mustard Seeds (Yellow & Black)",
      hsCode: "12075090",
      category: "mustard",
      badge: "Bold Sortex Cleaned",
      image: "images/mustard_seeds.webp",
      description: "Machine-cleaned and Sortex-purified bold yellow and small black mustard seeds. High oil yield.",
      specs: [
        { name: "Variety", value: "Bold Yellow & Small Black" },
        { name: "Oil Content", value: "Min 38% - 42%" },
        { name: "Origin", value: "Rajasthan / Gujarat, India" },
        { name: "Packing", value: "25 / 50 kg PP Bags" },
        { name: "Purity", value: "Min 99.5%" }
      ]
    },

    // --- 11. Fennel ---
    {
      id: "prod_fennel_seeds",
      title: "Fennel Seeds (Saunf Whole)",
      hsCode: "09096130",
      category: "fennel",
      badge: "Sortex Cleaned",
      image: "images/fennel_seeds.webp",
      description: "Machine-cleaned and Sortex-purified aromatic green Fennel seeds (Saunf). Sourced from Gujarat and Rajasthan.",
      specs: [
        { name: "Purity", value: "Min 99%" },
        { name: "Origin", value: "Gujarat / Rajasthan, India" },
        { name: "Packing", value: "25 / 50 kg PP Bags" },
        { name: "Volatile Oil", value: "Min 1.2%" },
        { name: "Moisture", value: "Max 9%" }
      ]
    },
    {
      id: "prod_fennel_powder",
      title: "Fennel Seeds Powder (Saunf Powder)",
      hsCode: "09096230",
      category: "fennel",
      badge: "Aromatic Ground",
      image: "images/fennel_powder.webp",
      description: "Finely ground pure fennel seed spice, cool milled to preserve sweet aromatic flavor and essential anise oils.",
      specs: [
        { name: "Mesh Size", value: "50 - 60 mesh" },
        { name: "Origin", value: "Gujarat, India" },
        { name: "Packing", value: "20 / 25 kg PP Bags" },
        { name: "Purity", value: "100% Pure, No Additives" },
        { name: "Moisture", value: "Max 8.5%" }
      ]
    },

    // --- 12. Coriander ---
    {
      id: "prod_coriander_seeds",
      title: "Coriander Seeds (Dhana Whole)",
      hsCode: "09092110",
      category: "coriander",
      badge: "Green Eagle Quality",
      image: "images/coriander_seeds.webp",
      description: "Whole sun-dried golden and green coriander seeds, thoroughly machine cleaned and graded for export.",
      specs: [
        { name: "Variety", value: "Eagle / Scoop / Super Green" },
        { name: "Origin", value: "Rajasthan / MP, India" },
        { name: "Packing", value: "25 / 40 kg Jute/PP Bags" },
        { name: "Purity", value: "Min 98.5% - 99%" },
        { name: "Moisture", value: "Max 9%" }
      ]
    },
    {
      id: "prod_coriander_powder",
      title: "Coriander Seed Powder (Dhana Powder)",
      hsCode: "09092200",
      category: "coriander",
      badge: "Cold Milled",
      image: "images/coriander_powder.webp",
      description: "Hygienically cold-milled pure coriander seed powder, preserving fresh herbal aroma and citrus notes.",
      specs: [
        { name: "Mesh Size", value: "50 - 60 mesh" },
        { name: "Origin", value: "Rajasthan, India" },
        { name: "Packing", value: "25 kg PP Bags with Liner" },
        { name: "Purity", value: "100% Pure, No Additives" },
        { name: "Moisture", value: "Max 9%" }
      ]
    },

    // --- 13. Cinnamon ---
    {
      id: "prod_cinnamon_whole",
      title: "Cinnamon Quills / Sticks (Dalchini)",
      hsCode: "09061110",
      category: "cinnamon",
      badge: "Ceylonese / Cassia Grade",
      image: "images/cinnamon_sticks.webp",
      description: "Premium whole rolled cinnamon bark quills with rich sweet woody aroma and high cinnamaldehyde oil content.",
      specs: [
        { name: "Grade", value: "ALBA / C5 Special / Bold Cassia" },
        { name: "Origin", value: "Kerala / South India" },
        { name: "Packing", value: "10 / 25 kg Cartons/Bags" },
        { name: "Volatile Oil", value: "Min 2.0%" },
        { name: "Moisture", value: "Max 12%" }
      ]
    },
    {
      id: "prod_cinnamon_powder",
      title: "Cinnamon Powder (Dalchini Powder)",
      hsCode: "09062000",
      category: "cinnamon",
      badge: "Sweet Spicy Ground",
      image: "images/cinnamon_powder.webp",
      description: "Pure finely ground cinnamon powder milled from selected bark quills, delivering intense sweet spice aroma.",
      specs: [
        { name: "Mesh Size", value: "60 - 80 mesh" },
        { name: "Origin", value: "India" },
        { name: "Packing", value: "15 / 25 kg Foil-Lined Bags" },
        { name: "Purity", value: "100% Pure Natural" },
        { name: "Moisture", value: "Max 10%" }
      ]
    },

    // --- 14. Fresh Vegetables ---
    {
      id: "prod_fresh_red_onion",
      title: "Fresh Red Onion (Nashik Export Quality)",
      hsCode: "07031019",
      category: "vegetables",
      badge: "A-Grade Export",
      image: "images/onion.webp",
      description: "Premium export-grade fresh Indian red onions from Nashik & Mahuva regions, packed in ventilated mesh bags for extended shelf life. Phytosanitary & fumigation certified for global markets.",
      specs: [
        { name: "Origin", value: "Nashik / Mahuva, India" },
        { name: "Size Grade", value: "45-65 mm / 55-75 mm / 75+ mm" },
        { name: "Moisture", value: "Max 6-8%" },
        { name: "Packing", value: "5 / 10 / 25 / 50 kg Mesh Bags" },
        { name: "Season", value: "Year-round (Peak: Dec - May)" }
      ]
    }
  ];

  // Populate Specific Product Dropdown in Inquiry Form with dynamic category filtering
  const populateProductDropdown = (categoryFilter = 'all') => {
    const productDropdown = document.getElementById('productSelected');
    if (!productDropdown) return;

    productDropdown.innerHTML = '<option value="" disabled selected>-- Select a Commodity or Product --</option>';

    const spiceKeywords = ['spices', 'turmeric', 'cumin', 'chilli', 'cardamom', 'black_pepper', 'ajwain', 'curry_leaves', 'clove', 'mustard', 'fennel', 'coriander', 'cinnamon', 'psyllium'];

    products.forEach(prod => {
      let match = false;
      const cat = (prod.category || '').toLowerCase();
      const filter = (categoryFilter || 'all').toLowerCase();

      if (filter === 'all') {
        match = true;
      } else if (filter === 'spices') {
        match = spiceKeywords.includes(cat);
      } else if (filter === 'vegetables') {
        match = cat === 'vegetables';
      } else {
        match = cat === filter;
      }

      if (match) {
        const opt = document.createElement('option');
        opt.value = `${prod.title} (${prod.hsCode})`;
        opt.textContent = `${prod.title} (${prod.hsCode})`;
        productDropdown.appendChild(opt);
      }
    });

    const fallbackOpt = document.createElement('option');
    fallbackOpt.value = "Custom Product Sourcing / Other Inquiry";
    fallbackOpt.textContent = "Custom Product Sourcing / Other Inquiry";
    productDropdown.appendChild(fallbackOpt);
  };

  // Dynamically populate Product Category select inside Sourcing center
  const populateProductCategorySelect = () => {
    const productCategorySelect = document.getElementById('productCategory');
    if (!productCategorySelect) return;

    productCategorySelect.innerHTML = `
      <option value="all">All Categories &amp; Export Divisions</option>
      <option value="spices">Spices, Seasonings &amp; Herbs</option>
      <option value="vegetables">Fresh Vegetables</option>
      <option value="custom">Bespoke Contract Sourcing / Other</option>
    `;
  };

  // Filter products when category changes
  const productCategorySelect = document.getElementById('productCategory');
  if (productCategorySelect) {
    productCategorySelect.addEventListener('change', (e) => {
      populateProductDropdown(e.target.value);
    });
  }

  // Render Public Catalog Items
  const renderPublicProducts = () => {
    const gridsWrapper = document.querySelector('#catalogLevel3 .grids-wrapper');
    const gridTurmeric = document.getElementById('gridTurmeric');
    const gridPsyllium = document.getElementById('gridPsyllium');
    const gridCumin = document.getElementById('gridCumin');
    const gridChilli = document.getElementById('gridChilli');
    const gridCardamom = document.getElementById('gridCardamom');
    const gridBlackPepper = document.getElementById('gridBlackPepper');
    const gridAjwain = document.getElementById('gridAjwain');
    const gridCurryLeaves = document.getElementById('gridCurryLeaves');
    const gridClove = document.getElementById('gridClove');
    const gridMustard = document.getElementById('gridMustard');
    const gridFennel = document.getElementById('gridFennel');
    const gridCoriander = document.getElementById('gridCoriander');
    const gridCinnamon = document.getElementById('gridCinnamon');
    const gridVegetables = document.getElementById('gridVegetables');

    if (!gridsWrapper) return;

    if (gridTurmeric) gridTurmeric.innerHTML = '';
    if (gridPsyllium) gridPsyllium.innerHTML = '';
    if (gridCumin) gridCumin.innerHTML = '';
    if (gridChilli) gridChilli.innerHTML = '';
    if (gridCardamom) gridCardamom.innerHTML = '';
    if (gridBlackPepper) gridBlackPepper.innerHTML = '';
    if (gridAjwain) gridAjwain.innerHTML = '';
    if (gridCurryLeaves) gridCurryLeaves.innerHTML = '';
    if (gridClove) gridClove.innerHTML = '';
    if (gridMustard) gridMustard.innerHTML = '';
    if (gridFennel) gridFennel.innerHTML = '';
    if (gridCoriander) gridCoriander.innerHTML = '';
    if (gridCinnamon) gridCinnamon.innerHTML = '';
    if (gridVegetables) gridVegetables.innerHTML = '';

    // Remove any previously generated custom category sections
    document.querySelectorAll('.commodity-section-custom').forEach(el => el.remove());

    const getProdIcon = (prod) => {
      if (prod.icon && prod.icon.trim()) return prod.icon.trim();
      const cat = (prod.category || '').toLowerCase();
      if (cat.includes('chilli') || cat.includes('pepper_hot')) return 'fa-solid fa-pepper-hot';
      if (cat.includes('onion') || cat.includes('vegetable')) return 'fa-solid fa-carrot';
      if (cat.includes('cumin') || cat.includes('fennel') || cat.includes('coriander') || cat.includes('mustard') || cat.includes('ajwain')) return 'fa-solid fa-seedling';
      if (cat.includes('psyllium')) return 'fa-solid fa-spa';
      return 'fa-solid fa-leaf';
    };

    products.forEach(prod => {
      const card = document.createElement('div');
      card.className = 'product-card';

      card.innerHTML = `
        <div class="product-img-wrapper">
          <img src="${escapeHTML(prod.image)}" alt="${escapeHTML(prod.title)}" title="${escapeHTML(prod.title)}" loading="lazy" width="400" height="300" class="product-img" onerror="this.src='images/logo.webp';">
          ${prod.badge ? `<span class="product-badge">${escapeHTML(prod.badge)}</span>` : ''}
        </div>
        <div class="product-info">
          <div style="display: flex; align-items: center; justify-content: space-between; gap: 0.5rem; margin-bottom: 0.8rem;">
            <span class="hs-code-tag" style="margin-bottom: 0;">HS CODE: ${escapeHTML(prod.hsCode)}</span>
            <span class="product-icon-pill" title="${escapeHTML(prod.categoryName || 'Commodity Logo')}">
              <i class="${escapeHTML(getProdIcon(prod))}"></i>
            </span>
          </div>
          <h3 class="product-title">${escapeHTML(prod.title)}</h3>
          <p class="product-desc">${escapeHTML(prod.description)}</p>
          <div class="product-actions">
            <button class="btn btn-primary quick-inquire-btn" data-product="${escapeHTML(prod.title)} (${escapeHTML(prod.hsCode)})" aria-label="Inquire now from ${escapeHTML(prod.title)} supplier and exporter">Inquire Now</button>
          </div>
        </div>
      `;

      const cat = prod.category ? prod.category.toLowerCase() : '';
      if (cat === 'turmeric' && gridTurmeric) {
        gridTurmeric.appendChild(card);
      } else if (cat === 'psyllium' && gridPsyllium) {
        gridPsyllium.appendChild(card);
      } else if (cat === 'cumin' && gridCumin) {
        gridCumin.appendChild(card);
      } else if (cat === 'chilli' && gridChilli) {
        gridChilli.appendChild(card);
      } else if (cat === 'cardamom' && gridCardamom) {
        gridCardamom.appendChild(card);
      } else if (cat === 'black_pepper' && gridBlackPepper) {
        gridBlackPepper.appendChild(card);
      } else if (cat === 'ajwain' && gridAjwain) {
        gridAjwain.appendChild(card);
      } else if (cat === 'curry_leaves' && gridCurryLeaves) {
        gridCurryLeaves.appendChild(card);
      } else if (cat === 'clove' && gridClove) {
        gridClove.appendChild(card);
      } else if (cat === 'mustard' && gridMustard) {
        gridMustard.appendChild(card);
      } else if (cat === 'fennel' && gridFennel) {
        gridFennel.appendChild(card);
      } else if (cat === 'coriander' && gridCoriander) {
        gridCoriander.appendChild(card);
      } else if (cat === 'cinnamon' && gridCinnamon) {
        gridCinnamon.appendChild(card);
      } else if ((cat === 'vegetables' || cat === 'onion' || cat === 'white_onion' || prod.commodity === 'vegetables') && gridVegetables) {
        gridVegetables.appendChild(card);
      } else {
        // Fallback for any custom dynamic categories
        const categoryId = `section_custom_${cat.replace(/[^a-z0-9]/g, '_')}`;
        let customSection = document.getElementById(categoryId);
        if (!customSection) {
          customSection = document.createElement('div');
          customSection.className = 'commodity-section commodity-section-custom';
          customSection.id = categoryId;
          const catHeading = prod.categoryName || (prod.category.charAt(0).toUpperCase() + prod.category.slice(1));
          const firstWord = prod.title ? prod.title.trim().split(/\s+/)[0].toUpperCase() : catHeading.split(' ')[0].toUpperCase();
          const autoCatBadge = prod.badge && prod.badge.endsWith('EXPORTER FROM INDIA') ? prod.badge : `${firstWord} EXPORTER FROM INDIA`;
          customSection.innerHTML = `
            <h3 class="commodity-section-title" style="font-size: 2rem; color: var(--primary-blue-dark); margin-bottom: 1.5rem; font-weight: 800; border-bottom: 2px solid rgba(214, 28, 44, 0.1); padding-bottom: 0.5rem; display: flex; align-items: center; gap: 0.8rem; flex-wrap: wrap;">
              <i class="${escapeHTML(getProdIcon(prod))}" style="color: #16a34a;"></i> ${escapeHTML(catHeading)}
              <span style="font-size: 0.8rem; font-weight: 600; text-transform: uppercase; background: #fffbeb; padding: 0.35rem 0.85rem; border-radius: var(--radius-sm); border: 1px solid #fef3c7; color: #d97706; margin-left: auto; letter-spacing: 0.5px;">
                ${escapeHTML(autoCatBadge)}
              </span>
            </h3>
            <div class="sub-products-grid" id="grid_${categoryId}"></div>
          `;
          gridsWrapper.appendChild(customSection);
        }
        const customGrid = document.getElementById(`grid_${categoryId}`);
        if (customGrid) {
          customGrid.appendChild(card);
        }
      }
    });

    const checkEmptyGrid = (grid) => {
      if (grid && grid.children.length === 0) {
        grid.innerHTML = `
          <div style="grid-column: span 3; text-align: center; padding: 4rem 2rem; background: var(--bg-card); border-radius: var(--radius-md); border: 1px dashed var(--border-light); width: 100%;">
            <i class="fa-solid fa-wheat-awn" style="font-size: 3rem; color: var(--text-muted); margin-bottom: 1.5rem;"></i>
            <h4 style="font-size: 1.4rem; color: var(--primary-blue-dark); margin-bottom: 0.5rem;">No commodities in this category</h4>
            <p style="color: var(--text-muted);">Please check back later or contact us directly.</p>
          </div>
        `;
      }
    };
    if (gridTurmeric) checkEmptyGrid(gridTurmeric);
    if (gridPsyllium) checkEmptyGrid(gridPsyllium);
    if (gridCumin) checkEmptyGrid(gridCumin);
    if (gridChilli) checkEmptyGrid(gridChilli);
    if (gridCardamom) checkEmptyGrid(gridCardamom);
    if (gridBlackPepper) checkEmptyGrid(gridBlackPepper);
    if (gridAjwain) checkEmptyGrid(gridAjwain);
    if (gridCurryLeaves) checkEmptyGrid(gridCurryLeaves);
    if (gridClove) checkEmptyGrid(gridClove);
    if (gridMustard) checkEmptyGrid(gridMustard);
    if (gridFennel) checkEmptyGrid(gridFennel);
    if (gridCoriander) checkEmptyGrid(gridCoriander);
    if (gridCinnamon) checkEmptyGrid(gridCinnamon);
    if (gridVegetables) checkEmptyGrid(gridVegetables);
  };

  const loadProducts = () => {
    const deleted = JSON.parse(localStorage.getItem('myexportworld_deleted_products') || '[]');

    // 1. Synchronous instant initialization
    try {
      const stored = localStorage.getItem('myexportworld_products_v17');
      if (stored) {
        products = JSON.parse(stored).filter(p => !deleted.includes(p.id));
      } else {
        products = sampleProducts.filter(p => !deleted.includes(p.id));
        localStorage.setItem('myexportworld_products_v17', JSON.stringify(products));
      }
    } catch (e) {
      products = sampleProducts.filter(p => !deleted.includes(p.id));
    }

    renderPublicProducts();
    populateProductDropdown();
    populateProductCategorySelect();

    // 2. Asynchronous Firestore background sync
    if (db) {
      db.collection('products').onSnapshot(snapshot => {
        let remoteProducts = [];
        if (!snapshot.empty) {
          remoteProducts = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        }

        const currentDeleted = JSON.parse(localStorage.getItem('myexportworld_deleted_products') || '[]');
        const productMap = new Map();
        sampleProducts.filter(p => !currentDeleted.includes(p.id)).forEach(p => productMap.set(p.id, p));
        remoteProducts.filter(p => !currentDeleted.includes(p.id)).forEach(p => productMap.set(p.id, p));

        products = Array.from(productMap.values());

        try {
          localStorage.setItem('myexportworld_products_v17', JSON.stringify(products));
        } catch (e) {}
        renderPublicProducts();
        populateProductDropdown();
        populateProductCategorySelect();
      }, err => {
        console.error("Firestore products sync error:", err);
      });
    }
  };

  loadProducts();

  // --- 8. Dynamic Products Nested Catalog Explorer ---
  const level1 = document.getElementById('catalogLevel1');
  const level2 = document.getElementById('catalogLevel2');
  const level3 = document.getElementById('catalogLevel3');
  const gridTurmeric = document.getElementById('gridTurmeric');
  const gridPsyllium = document.getElementById('gridPsyllium');
  const gridCumin = document.getElementById('gridCumin');
  const gridChilli = document.getElementById('gridChilli');

  // Dynamic Navigation Transitions
  const navigateToLevel1 = () => {
    const l1 = document.getElementById('catalogLevel1');
    const l2 = document.getElementById('catalogLevel2');
    const l3 = document.getElementById('catalogLevel3');
    if (l1) l1.classList.remove('hidden');
    if (l2) l2.classList.add('hidden');
    if (l3) l3.classList.add('hidden');

    const heroTitle = document.getElementById('catalogHeroTitle');
    if (heroTitle) heroTitle.textContent = "Agricultural Commodities";

    // Reset breadcrumbs
    const breadHome = document.getElementById('breadHome');
    const breadCategory = document.getElementById('breadCategory');
    const breadCommoditySep = document.getElementById('breadCommoditySep');
    const breadCommodity = document.getElementById('breadCommodity');

    if (breadHome) breadHome.classList.add('active');
    if (breadCategory) {
      breadCategory.textContent = "Export Divisions";
      breadCategory.classList.remove('active');
      breadCategory.classList.remove('hidden');
    }
    if (breadCommoditySep) breadCommoditySep.classList.add('hidden');
    if (breadCommodity) breadCommodity.classList.add('hidden');
  };

  const navigateToLevel2 = () => {
    const l1 = document.getElementById('catalogLevel1');
    const l2 = document.getElementById('catalogLevel2');
    const l3 = document.getElementById('catalogLevel3');
    if (l1) l1.classList.add('hidden');
    if (l2) l2.classList.remove('hidden');
    if (l3) l3.classList.add('hidden');

    const breadHome = document.getElementById('breadHome');
    const breadCategory = document.getElementById('breadCategory');
    const breadCommoditySep = document.getElementById('breadCommoditySep');
    const breadCommodity = document.getElementById('breadCommodity');

    // Breadcrumbs: Catalog > Spices
    if (breadHome) breadHome.classList.remove('active');
    if (breadCategory) {
      breadCategory.textContent = "Spices & Herbs";
      breadCategory.classList.remove('hidden');
      breadCategory.classList.add('active');
    }
    if (breadCommoditySep) breadCommoditySep.classList.add('hidden');
    if (breadCommodity) breadCommodity.classList.add('hidden');
  };

  const categoryTitleMap = {
    'all': 'All Commodities & Divisions',
    'spices': 'Spices, Seasonings & Herbs',
    'vegetables': 'Fresh Vegetables',
    'onion': 'Fresh Red Onion',
    'turmeric': 'Turmeric (Haldi)',
    'psyllium': 'Psyllium Husk (Isabgol)',
    'cumin': 'Cumin Seeds & Powder',
    'chilli': 'Red Chilli & Powder',
    'cardamom': 'Cardamom & Powder',
    'black_pepper': 'Black Pepper & Powder',
    'ajwain': 'Ajwain (Carom Seeds)',
    'curry_leaves': 'Curry Leaves & Powder',
    'clove': 'Clove & Powder',
    'mustard': 'Mustard Seeds',
    'fennel': 'Fennel Seeds (Saunf)',
    'coriander': 'Coriander Seeds & Powder',
    'cinnamon': 'Cinnamon & Powder'
  };

  const navigateToLevel3 = (filterCategory = 'all') => {
    const l1 = document.getElementById('catalogLevel1');
    const l2 = document.getElementById('catalogLevel2');
    const l3 = document.getElementById('catalogLevel3');
    if (l1) l1.classList.add('hidden');
    if (l2) l2.classList.add('hidden');
    if (l3) l3.classList.remove('hidden');

    const catLower = (filterCategory || 'all').toLowerCase();
    const spiceList = ['turmeric', 'psyllium', 'cumin', 'chilli', 'cardamom', 'black_pepper', 'ajwain', 'curry_leaves', 'clove', 'mustard', 'fennel', 'coriander', 'cinnamon'];
    const isVegetable = (catLower === 'vegetables' || catLower === 'onion');

    const heroTitle = document.getElementById('catalogHeroTitle');
    const breadHome = document.getElementById('breadHome');
    const breadCategory = document.getElementById('breadCategory');
    const breadCommoditySep = document.getElementById('breadCommoditySep');
    const breadCommodity = document.getElementById('breadCommodity');

    // Breadcrumbs & Hero Title
    if (breadHome) breadHome.classList.remove('active');
    if (isVegetable) {
      if (heroTitle) heroTitle.textContent = "Fresh Vegetables";
      if (breadCategory) {
        breadCategory.textContent = "Fresh Vegetables";
        breadCategory.classList.remove('hidden');
        if (catLower === 'vegetables') {
          breadCategory.classList.add('active');
          if (breadCommoditySep) breadCommoditySep.classList.add('hidden');
          if (breadCommodity) breadCommodity.classList.add('hidden');
        } else {
          breadCategory.classList.remove('active');
          if (breadCommoditySep) breadCommoditySep.classList.remove('hidden');
          if (breadCommodity) {
            breadCommodity.textContent = categoryTitleMap[catLower] || "Fresh Red Onion";
            breadCommodity.classList.remove('hidden');
            breadCommodity.classList.add('active');
          }
        }
      }
    } else {
      if (heroTitle) heroTitle.textContent = "Agricultural Commodities";
      if (breadCategory) {
        breadCategory.textContent = "Spices";
        breadCategory.classList.remove('hidden');
        if (catLower === 'all' || catLower === 'spices') {
          breadCategory.classList.add('active');
          if (breadCommoditySep) breadCommoditySep.classList.add('hidden');
          if (breadCommodity) breadCommodity.classList.add('hidden');
        } else if (spiceList.includes(catLower)) {
          breadCategory.classList.remove('active');
          if (breadCommoditySep) breadCommoditySep.classList.remove('hidden');
          if (breadCommodity) {
            breadCommodity.textContent = categoryTitleMap[catLower] || (catLower.charAt(0).toUpperCase() + catLower.slice(1));
            breadCommodity.classList.remove('hidden');
            breadCommodity.classList.add('active');
          }
        } else {
          breadCategory.classList.remove('active');
          if (breadCommoditySep) breadCommoditySep.classList.remove('hidden');
          if (breadCommodity) {
            breadCommodity.textContent = categoryTitleMap[catLower] || (catLower.charAt(0).toUpperCase() + catLower.slice(1));
            breadCommodity.classList.remove('hidden');
            breadCommodity.classList.add('active');
          }
        }
      }
    }

    // Toggle filter bars based on division (Spices vs Vegetables)
    const tabsSpices = document.getElementById('catalogFilterTabsSpices');
    const tabsVegetables = document.getElementById('catalogFilterTabsVegetables');

    if (isVegetable) {
      if (tabsSpices) {
        tabsSpices.style.setProperty('display', 'none', 'important');
        tabsSpices.classList.add('hidden');
      }
      if (tabsVegetables) {
        tabsVegetables.style.setProperty('display', 'flex', 'important');
        tabsVegetables.classList.remove('hidden');
      }
      // Set active button in vegetables bar
      document.querySelectorAll('#catalogFilterTabsVegetables .filter-tab-btn').forEach(btn => {
        const btnCat = btn.getAttribute('data-category');
        if (btnCat === catLower) {
          btn.classList.add('active');
        } else {
          btn.classList.remove('active');
        }
      });
    } else {
      if (tabsSpices) {
        tabsSpices.style.setProperty('display', 'flex', 'important');
        tabsSpices.classList.remove('hidden');
      }
      if (tabsVegetables) {
        tabsVegetables.style.setProperty('display', 'none', 'important');
        tabsVegetables.classList.add('hidden');
      }
      // Set active button in spices bar
      document.querySelectorAll('#catalogFilterTabsSpices .filter-tab-btn').forEach(btn => {
        const btnCat = btn.getAttribute('data-category');
        if (btnCat === catLower || (catLower === 'spices' && btnCat === 'all')) {
          btn.classList.add('active');
        } else {
          btn.classList.remove('active');
        }
      });
    }

    // Complete mapping of all commodity sections
    const allSections = [
      { id: 'sectionTurmeric', cat: 'turmeric' },
      { id: 'sectionPsyllium', cat: 'psyllium' },
      { id: 'sectionCumin', cat: 'cumin' },
      { id: 'sectionChilli', cat: 'chilli' },
      { id: 'sectionCardamom', cat: 'cardamom' },
      { id: 'sectionBlackPepper', cat: 'black_pepper' },
      { id: 'sectionAjwain', cat: 'ajwain' },
      { id: 'sectionCurryLeaves', cat: 'curry_leaves' },
      { id: 'sectionClove', cat: 'clove' },
      { id: 'sectionMustard', cat: 'mustard' },
      { id: 'sectionFennel', cat: 'fennel' },
      { id: 'sectionCoriander', cat: 'coriander' },
      { id: 'sectionCinnamon', cat: 'cinnamon' },
      { id: 'sectionVegetables', cat: 'vegetables' }
    ];

    if (isVegetable) {
      // In Fresh Vegetables: strictly show sectionVegetables and hide all 13 spice sections
      allSections.forEach(s => {
        const el = document.getElementById(s.id);
        if (el) {
          if (s.cat === 'vegetables') {
            el.classList.remove('hidden');
          } else {
            el.classList.add('hidden');
          }
        }
      });
      document.querySelectorAll('.commodity-section-custom').forEach(sec => sec.classList.add('hidden'));
    } else if (catLower === 'all' || catLower === 'spices') {
      // In Spices Commodities: Show all 13 spice sections, strictly hide vegetables
      allSections.forEach(s => {
        const el = document.getElementById(s.id);
        if (el) {
          if (s.cat === 'vegetables') {
            el.classList.add('hidden');
          } else {
            el.classList.remove('hidden');
          }
        }
      });
      document.querySelectorAll('.commodity-section-custom').forEach(sec => sec.classList.add('hidden'));
    } else {
      // Show ONLY the selected spice category, hide everything else!
      allSections.forEach(s => {
        const el = document.getElementById(s.id);
        if (el) {
          if (s.cat === catLower) {
            el.classList.remove('hidden');
          } else {
            el.classList.add('hidden');
          }
        }
      });
      document.querySelectorAll('.commodity-section-custom').forEach(sec => {
        const customCat = sec.id.replace('section_custom_', '');
        sec.classList.toggle('hidden', customCat !== catLower);
      });
    }
  };

  window.navigateToLevel3 = navigateToLevel3;
  window.navigateToLevel2 = navigateToLevel2;
  window.navigateToLevel1 = navigateToLevel1;

  // Event bindings
  // Level 1 Card/Action clicks -> Navigate to Level 2 (Spices) or Level 3 (Division)
  const btnExploreAgri = document.getElementById('btnExploreAgri');
  const categoryCardAgri = document.getElementById('categoryCardAgri');

  const handleSpicesDivisionClick = (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    navigateToLevel3('all');
    window.location.hash = 'product-details';
    document.getElementById('catalogLevel3')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  if (btnExploreAgri) {
    btnExploreAgri.addEventListener('click', handleSpicesDivisionClick);
  }
  if (categoryCardAgri) {
    categoryCardAgri.addEventListener('click', handleSpicesDivisionClick);
  }

  const bindDivisionClick = (btnId, cardId, category) => {
    const btn = document.getElementById(btnId);
    const card = document.getElementById(cardId);
    const handler = (e) => {
      if (e) {
        e.preventDefault();
        e.stopPropagation();
      }
      navigateToLevel3(category);
      window.location.hash = category;
      document.getElementById('catalogLevel3')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    if (btn) btn.addEventListener('click', handler);
    if (card) card.addEventListener('click', handler);
  };

  bindDivisionClick('btnExploreVegetables', 'categoryCardVegetables', 'vegetables');

  // Level 2 Spotlight Cards / Action clicks -> Navigate to Level 3 filtered by commodity
  const bindSpotlightClick = (btnId, cardId, categoryHash) => {
    const btn = document.getElementById(btnId);
    const card = document.getElementById(cardId);
    const handler = (e) => {
      if (e) e.stopPropagation();
      navigateToLevel3(categoryHash);
      window.location.hash = categoryHash;
    };
    if (btn) btn.addEventListener('click', handler);
    if (card) card.addEventListener('click', handler);
  };

  bindSpotlightClick('btnSelectTurmeric', 'spotlightCardTurmeric', 'turmeric');
  bindSpotlightClick('btnSelectPsyllium', 'spotlightCardPsyllium', 'psyllium');
  bindSpotlightClick('btnSelectCumin', 'spotlightCardCumin', 'cumin');
  bindSpotlightClick('btnSelectChilli', 'spotlightCardChilli', 'chilli');
  bindSpotlightClick('btnSelectCardamom', 'spotlightCardCardamom', 'cardamom');
  bindSpotlightClick('btnSelectBlackPepper', 'spotlightCardBlackPepper', 'black_pepper');
  bindSpotlightClick('btnSelectAjwain', 'spotlightCardAjwain', 'ajwain');
  bindSpotlightClick('btnSelectCurryLeaves', 'spotlightCardCurryLeaves', 'curry_leaves');
  bindSpotlightClick('btnSelectClove', 'spotlightCardClove', 'clove');
  bindSpotlightClick('btnSelectMustard', 'spotlightCardMustard', 'mustard');
  bindSpotlightClick('btnSelectFennel', 'spotlightCardFennel', 'fennel');
  bindSpotlightClick('btnSelectCoriander', 'spotlightCardCoriander', 'coriander');
  bindSpotlightClick('btnSelectCinnamon', 'spotlightCardCinnamon', 'cinnamon');

  // Level 2 Back click -> Returns to Level 1
  const btnBackToLevel1 = document.getElementById('btnBackToLevel1');
  if (btnBackToLevel1) {
    btnBackToLevel1.addEventListener('click', (e) => {
      if (e) e.stopPropagation();
      navigateToLevel1();
      window.location.hash = 'product';
    });
  }

  // Level 3 Back click -> Returns to Level 1 (Categories)
  const btnBackToLevel2 = document.getElementById('btnBackToLevel2');
  if (btnBackToLevel2) {
    btnBackToLevel2.addEventListener('click', (e) => {
      if (e) e.stopPropagation();
      navigateToLevel1();
      window.location.hash = 'product';
    });
  }

  // Level 3 Category Filter Tabs click
  document.querySelectorAll('.filter-tab-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      if (e) e.stopPropagation();
      const cat = btn.getAttribute('data-category');
      navigateToLevel3(cat);
      window.location.hash = cat === 'all' ? 'product-details' : cat;
      document.getElementById('catalogLevel3')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  // Breadcrumb action binds
  const breadHome = document.getElementById('breadHome');
  const breadCategory = document.getElementById('breadCategory');
  if (breadHome) {
    breadHome.addEventListener('click', () => {
      navigateToLevel1();
      window.location.hash = 'product';
    });
  }
  if (breadCategory) {
    breadCategory.addEventListener('click', () => {
      navigateToLevel2();
      window.location.hash = 'spices';
    });
  }

  // --- 2. MPA Local Routing & Prefill Handlers ---
  
  // Handle Products Catalog Hash Navigation
  const handleProductsRouting = () => {
    const level1 = document.getElementById('catalogLevel1');
    if (!level1) return;
    
    const hash = (window.location.hash || '').toLowerCase();
    if (hash === '#spices' || hash === '#product-details' || hash === '#all') {
      navigateToLevel3('all');
    } else if (hash === '#vegetables' || hash === '#fresh-vegetables') {
      navigateToLevel3('vegetables');
    } else if (hash === '#onion' || hash === '#red-onion') {
      navigateToLevel3('onion');
    } else if (hash === '#turmeric') {
      navigateToLevel3('turmeric');
    } else if (hash === '#psyllium') {
      navigateToLevel3('psyllium');
    } else if (hash === '#cumin') {
      navigateToLevel3('cumin');
    } else if (hash === '#chilli' || hash === '#red-chilli') {
      navigateToLevel3('chilli');
    } else if (hash === '#cardamom') {
      navigateToLevel3('cardamom');
    } else if (hash === '#black_pepper' || hash === '#black-pepper') {
      navigateToLevel3('black_pepper');
    } else if (hash === '#ajwain') {
      navigateToLevel3('ajwain');
    } else if (hash === '#curry_leaves' || hash === '#curry-leaves') {
      navigateToLevel3('curry_leaves');
    } else if (hash === '#clove') {
      navigateToLevel3('clove');
    } else if (hash === '#mustard') {
      navigateToLevel3('mustard');
    } else if (hash === '#fennel') {
      navigateToLevel3('fennel');
    } else if (hash === '#coriander') {
      navigateToLevel3('coriander');
    } else if (hash === '#cinnamon') {
      navigateToLevel3('cinnamon');
    } else if (hash === '#product-details' || hash === '#all') {
      navigateToLevel3('all');
    } else {
      navigateToLevel1();
    }
  };
  
  // Handle Blog Article Hash Navigation
  const handleBlogRouting = () => {
    const blogGrid = document.getElementById('blogCardGrid');
    const blogSingleView = document.getElementById('blogSingleView');
    if (!blogGrid) return;
    
    if (window.location.hash === '#blog-article' && currentBlogPost) {
      openArticleReader(currentBlogPost);
    } else {
      if (blogGrid) blogGrid.style.display = 'grid';
      if (blogSingleView) blogSingleView.style.display = 'none';
      renderBlogGrid('all');
    }
  };

  // Blog Back Button Handler — navigate from article view back to grid
  const btnBlogBack = document.getElementById('btnBlogBack');
  if (btnBlogBack) {
    btnBlogBack.addEventListener('click', () => {
      const blogGrid = document.getElementById('blogCardGrid');
      const blogSingleView = document.getElementById('blogSingleView');
      if (blogGrid) blogGrid.style.display = 'grid';
      if (blogSingleView) blogSingleView.style.display = 'none';
      currentBlogPost = null;
      // Remove the blog-article hash to reflect navigation state
      if (window.location.hash === '#blog-article') {
        history.pushState(null, '', window.location.pathname + window.location.search);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
  
  window.addEventListener('hashchange', () => {
    handleProductsRouting();
    handleBlogRouting();
  });
  
  // Prefill Inquiry Form from Sourcing Card Redirects
  const handleInquiryPrefill = () => {
    const inquiryForm = document.getElementById('inquiryForm');
    if (!inquiryForm) return;
    
    const productDropdown = document.getElementById('productSelected');
    const prefillProduct = localStorage.getItem('inquiry_product');
    if (prefillProduct && productDropdown) {
      let optionExists = Array.from(productDropdown.options).some(opt => opt.value === prefillProduct);
      if (!optionExists) {
        const opt = document.createElement('option');
        opt.value = prefillProduct;
        opt.textContent = prefillProduct;
        productDropdown.appendChild(opt);
      }
      productDropdown.value = prefillProduct;
      localStorage.removeItem('inquiry_product');
      showToast(`Selected: ${prefillProduct}`, "success");
    }
  };
  
  // Execute on load
  handleProductsRouting();
  handleBlogRouting();
  handleInquiryPrefill();
  
  // Header Scroll Activation State
  const header = document.getElementById('mainHeader');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });

  // --- 3. Dynamic Products Inquiries Integration ---
  const productDropdown = document.getElementById('productSelected');

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.quick-inquire-btn');
    if (btn) {
      const productName = btn.getAttribute('data-product');
      if (productName) {
        localStorage.setItem('inquiry_product', productName);
        window.location.href = 'inquiry';
      }
    }
  });

  // --- 4. Inquiry Form Management ---
  const GOOGLE_SHEETS_URL = "https://script.google.com/macros/s/AKfycbyxoOmVpFvdpVuAaOQOQ_CzW4C2XyXSrFTEN7Ws-zW_DOM-FbxNx2zicFj1HcqleXDt/exec";
  const inquiryForm = document.getElementById('inquiryForm');
  const inquiryCardWrapper = document.getElementById('inquiryCardWrapper');
  const inquirySuccessView = document.getElementById('inquirySuccessView');
  const btnInquiryReset = document.getElementById('btnInquiryReset');

  if (inquiryForm) {
    inquiryForm.addEventListener('submit', (e) => {
      e.preventDefault();

      // Read form fields
      const companyName = document.getElementById('companyName').value.trim();
      const buyerName = document.getElementById('buyerName').value.trim();
      const contactNo = document.getElementById('contactNo').value.trim();
      const buyerEmail = document.getElementById('buyerEmail').value.trim();
      const buyerAddress = document.getElementById('buyerAddress').value.trim();
      const productSelected = document.getElementById('productSelected').value;
      const buyerQuestion = document.getElementById('buyerQuestion').value.trim();

      // Validation
      if (!companyName || !buyerName || !contactNo || !buyerEmail || !buyerAddress || !productSelected || !buyerQuestion) {
        showToast("Please fill in all mandatory fields.", "warning");
        // Highlight empty required fields
        ['companyName','buyerName','contactNo','buyerEmail','buyerAddress','productSelected','buyerQuestion'].forEach(id => {
          const el = document.getElementById(id);
          if (el && !el.value.trim()) {
            el.style.borderColor = 'var(--accent-red)';
            el.addEventListener('input', () => { el.style.borderColor = ''; }, { once: true });
          }
        });
        return;
      }

      // Disable submit button to prevent double-submit
      const submitBtn = inquiryForm.querySelector('button[type="submit"]');
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = `Saving... <i class="fa-solid fa-spinner fa-spin"></i>`;
      }

      // Format timestamp
      const now = new Date();
      const timestamp = now.getFullYear() + '-' +
        String(now.getMonth() + 1).padStart(2, '0') + '-' +
        String(now.getDate()).padStart(2, '0') + ' ' +
        String(now.getHours()).padStart(2, '0') + ':' +
        String(now.getMinutes()).padStart(2, '0') + ':' +
        String(now.getSeconds()).padStart(2, '0');

      const newInquiry = { timestamp, companyName, buyerName, contactNo, buyerEmail, buyerAddress, productSelected, buyerQuestion };

      // Step 1: Save to localStorage immediately (never lose data)
      try {
        const existing = JSON.parse(localStorage.getItem('myexportworld_inquiries') || '[]');
        existing.unshift(newInquiry);
        localStorage.setItem('myexportworld_inquiries', JSON.stringify(existing));
        inquiries = existing;
      } catch (ex) {}

      // Step 2: Save to Firestore (non-blocking background)
      if (db) {
        db.collection('inquiries').add(newInquiry).catch(err => console.warn("Firestore inquiry sync:", err));
      }

      // Helper function to escape HTML special characters for Telegram HTML mode
      const escapeTelegramHTML = (str) => {
        if (!str) return '';
        return String(str)
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;');
      };

      // Step 4: Send to Google Sheets (which logs the inquiry row and dispatches single Telegram notification)
      if (GOOGLE_SHEETS_URL && GOOGLE_SHEETS_URL !== "YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL") {
        try {
          fetch(GOOGLE_SHEETS_URL, {
            method: "POST",
            headers: { "Content-Type": "text/plain;charset=utf-8" },
            body: JSON.stringify(newInquiry),
            keepalive: true
          }).catch(() => {});
        } catch (gsErr) {
          console.warn("Google Sheets sync error:", gsErr);
        }
      }

      // Step 3: Show success view in UI
      if (inquiryCardWrapper) inquiryCardWrapper.style.display = 'none';
      if (inquirySuccessView) inquirySuccessView.style.display = 'block';
      showToast("Inquiry submitted successfully!", "success");
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = `Submit Inquiry <i class="fa-solid fa-paper-plane"></i>`;
      }

    });
  }

  // Reset Inquiry Form
  if (btnInquiryReset) {
    btnInquiryReset.addEventListener('click', () => {
      inquiryForm.reset();
      inquirySuccessView.style.display = 'none';
      inquiryCardWrapper.style.display = 'grid';
    });
  }

  // Add toast exit keyframes dynamically
  const styleSheet = document.createElement("style");
  styleSheet.innerText = `
    @keyframes toastSlideOut {
      from { transform: translateX(0); opacity: 1; }
      to { transform: translateX(120%); opacity: 0; }
    }
  `;
  document.head.appendChild(styleSheet);

  // --- 10. Animated Stats Counter Engine (Intersection Observer) ---
  const statsSection = document.getElementById('statsSection');
  const statCards = document.querySelectorAll('.stat-counter-card');
  const statCounters = document.querySelectorAll('.stat-count-value');
  let statsAnimated = false;

  /**
   * Smoothly animate a number from 0 to target using easeOutQuart curve
   */
  function animateCounter(el) {
    const target = parseInt(el.getAttribute('data-target'), 10);
    const duration = 2000; // 2 seconds
    const startTime = performance.now();

    function easeOutQuart(t) {
      return 1 - Math.pow(1 - t, 4);
    }

    function updateCounter(currentTime) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easedProgress = easeOutQuart(progress);
      const current = Math.round(easedProgress * target);
      el.textContent = current;

      if (progress < 1) {
        requestAnimationFrame(updateCounter);
      } else {
        el.textContent = target;
      }
    }

    requestAnimationFrame(updateCounter);
  }

  /**
   * Trigger the full stats entrance animation sequence
   */
  function triggerStatsAnimation() {
    if (statsAnimated) return;
    statsAnimated = true;

    // Stagger card entrance animations
    statCards.forEach((card, index) => {
      setTimeout(() => {
        card.classList.add('animated-in');
      }, index * 150);
    });

    // Start counter animations with a slight delay after cards appear
    statCounters.forEach((counter, index) => {
      setTimeout(() => {
        animateCounter(counter);
      }, 400 + (index * 150));
    });
  }

  // Use Intersection Observer to trigger animation when section scrolls into view
  if (statsSection) {
    if ('IntersectionObserver' in window) {
      const statsObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !statsAnimated) {
            triggerStatsAnimation();
            statsObserver.unobserve(entry.target);
          }
        });
      }, {
        threshold: 0.1 // Trigger when 10% of the section is visible
      });

      statsObserver.observe(statsSection);
    }
    // Fallback trigger after 600ms in case observer threshold is missed
    setTimeout(() => {
      if (!statsAnimated) triggerStatsAnimation();
    }, 600);
  }

  // --- Hydrate Protected Email Links (Anti-Spam Bot Obfuscation) ---
  document.querySelectorAll('.protected-email[data-user][data-domain]').forEach(el => {
    const addr = el.getAttribute('data-user') + '@' + el.getAttribute('data-domain');
    el.setAttribute('href', 'mailto:' + addr);
    if (el.getAttribute('data-show-text') === 'true') {
      el.textContent = addr;
    }
  });

  // --- Dynamic Certificates Loader ---
  const isPdfCert = (src) => {
    if (!src || typeof src !== 'string') return false;
    const lower = src.trim().toLowerCase();
    return lower.startsWith('data:application/pdf') || lower.endsWith('.pdf') || lower.includes('.pdf?');
  };

  window.openCertificateDocument = (certIndex) => {
    try {
      const deleted = JSON.parse(localStorage.getItem('myexportworld_deleted_certs') || '[]');
      const stored = localStorage.getItem('myexportworld_certificates');
      const certs = stored ? JSON.parse(stored).filter(c => !deleted.includes(c.id)) : [];
      const cert = certs[certIndex];
      if (!cert || !cert.image) {
        alert(`${cert ? cert.title : 'Certificate'}: Verified export compliance registration.`);
        return;
      }
      const src = cert.image.trim();
      if (src.startsWith('data:application/pdf')) {
        const base64Part = src.split(',')[1];
        const byteCharacters = atob(base64Part);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
          byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        const blob = new Blob([byteArray], { type: 'application/pdf' });
        const blobUrl = URL.createObjectURL(blob);
        window.open(blobUrl, '_blank');
      } else {
        window.open(src, '_blank');
      }
    } catch (e) {
      console.error("Failed to open certificate document:", e);
    }
  };

  const loadPublicCertificates = () => {
    const container = document.getElementById('certificatesContainer');
    if (!container) return;

    const deleted = JSON.parse(localStorage.getItem('myexportworld_deleted_certs') || '[]');
    let certs = [];
    try {
      const stored = localStorage.getItem('myexportworld_certificates');
      if (stored) {
        certs = JSON.parse(stored).filter(c => !deleted.includes(c.id));
      }
    } catch (e) {
      certs = [];
    }

    if (!certs || certs.length === 0) return;

    container.innerHTML = certs.map((c, idx) => {
      const pdfDoc = isPdfCert(c.image);
      const previewHTML = (c.image && !pdfDoc) ? (
        `<div style="padding: 1.25rem 1.5rem 0 1.5rem; text-align: center;">
           <img src="${escapeHTML(c.image)}" alt="${escapeHTML(c.title)}" width="200" height="140" style="max-height: 140px; max-width: 100%; object-fit: contain; border-radius: var(--radius-sm); border: 1px solid var(--border-light); background: #fff; cursor: pointer;" onclick="openCertificateDocument(${idx})" onerror="this.style.display='none';">
         </div>`
      ) : '';

      return `
      <div class="cert-card">
        <div class="cert-top-stripe ${escapeHTML(c.theme || 'blue')}"></div>
        ${previewHTML}
        <div class="cert-body">
          <div class="cert-icon-wrapper flex-center ${escapeHTML(c.theme || 'blue')}">
            <i class="${escapeHTML(c.icon || 'fa-solid fa-certificate')}"></i>
          </div>
          <div class="cert-content">
            <span class="cert-authority">${escapeHTML(c.authority || 'Govt. Recognized')}</span>
            <h3 class="cert-title">${escapeHTML(c.title)}</h3>
            <p class="cert-desc">${escapeHTML(c.desc)}</p>
            <div class="cert-meta">
              <span class="cert-label">License Type</span>
              <span class="cert-value">${escapeHTML(c.label || 'Certified')}</span>
            </div>
            <div class="cert-meta">
              <span class="cert-label">Registry Status</span>
              <span class="cert-value active"><span class="status-dot"></span> Active &amp; Verified</span>
            </div>
          </div>
        </div>
        <div class="cert-footer">
          <button class="btn btn-cert" onclick="openCertificateDocument(${idx})">
            <i class="fa-regular fa-file-pdf"></i> View Certificate
          </button>
        </div>
      </div>
    `;
    }).join('');
  };

  loadPublicCertificates();

  // Prevent leaving the site directly without confirmation ONLY if form is dirty
  window.addEventListener('beforeunload', (e) => {
    const companyName = document.getElementById('companyName')?.value.trim() || '';
    const buyerName = document.getElementById('buyerName')?.value.trim() || '';
    const contactNo = document.getElementById('contactNo')?.value.trim() || '';
    const buyerEmail = document.getElementById('buyerEmail')?.value.trim() || '';
    const buyerAddress = document.getElementById('buyerAddress')?.value.trim() || '';
    const buyerQuestion = document.getElementById('buyerQuestion')?.value.trim() || '';

    // If any input is filled, warn the user
    if (companyName || buyerName || contactNo || buyerEmail || buyerAddress || buyerQuestion) {
      e.preventDefault();
      e.returnValue = 'You have unsaved changes in your inquiry form. Are you sure you want to leave?';
      return e.returnValue;
    }
  });

});
