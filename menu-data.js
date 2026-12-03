/* بيانات المنيو الافتراضية لمطعم بيت المندي | BAIT AL-MANDI (45 وجبة ضمن 5 تصنيفات) */
window.BAIT_ALMANDI_DEFAULT_DATA = {
  restaurant: {
    nameAr: "بيت المندي",
    nameEn: "BAIT AL-MANDI",
    tagline: "أصالة المندي العراقي واليمني على نار الحطب",
    aboutText:
      "في بيت المندي نجمع بين نار الحطب وأصالة التوابل العراقية واليمنية لنقدّم لكم أشهى أطباق المندي والقوزي والدولمة والمسكوف المحضّرة يومياً بأجود أنواع اللحم العراقي الطازج.",
    phone: "0770 123 4567",
    whatsapp: "9647726151606",
    deliveryFee: 2000,
    instagram: "bait.almandi.iq",
    address: "بغداد، المنصور – شارع 14 رمضان",
    mapUrl: "https://www.openstreetmap.org/?mlat=33.3152&mlon=44.3418#map=15/33.3152/44.3418",
    workingHours: "يومياً من 11 صباحاً إلى 12 منتصف الليل",
    deliveryInfo: "صالة عائلية تراثية، ولائم ومناسبات، وخدمة سفري وتوصيل",
    heroTitle: "كرم الضيافة وأصالة المندي العراقي",
    heroSubtitle:
      "استعرض قائمة بيت المندي المختارة من مندي اللحم والدجاج، القوزي العراقي، الدولمة، التشريب، والمسكوف على الحطب.",
    heroImage: "src/assets/images/mandi_hero_feast_1796223692394.jpg",
    logoImage: "",
    bgImage: "",
    bgColor: "#FFFFFF",
    uiTexts: {
      searchPlaceholder: "ابحث عن مندي، قوزي، دولمة...",
      allCategoryLabel: "الكل",
      tabMenuLabel: "المنيو",
      tabCartLabel: "السلة",
      tabFavLabel: "المفضلة",
      tabInfoLabel: "المطعم",
      favPageTitle: "وجباتي المفضلة",
      favEmptyText: "قائمة المفضلة فارغة حالياً",
      cartPageTitle: "سلة الطلب",
      cartEmptyText: "سلة الطلب فارغة حالياً",
      addToCartLabel: "إضافة للسلة",
      whatsappOrderLabel: "إتمام الطلب عبر واتساب",
      callBtnTitle: "اتصال مباشر",
      igBtnTitle: "إنستغرام",
      addressLabel: "الموقع (اضغط للفتح على الخريطة)",
      hoursLabel: "ساعات العمل",
      serviceLabel: "الضيافة والخدمة",
      currencyLabel: "د.ع",
      favAddLabel: "إضافة للمفضلة",
      favSavedLabel: "في المفضلة",
      shareBtnLabel: "مشاركة",
      doneBtnLabel: "تم"
    }
  },
  categories: [
    {
      id: "cat-lamb-mandi",
      name: "مندي اللحم والقوزي",
      image: "src/assets/images/mandi_lamb_qoozi_1796223693463.jpg"
    },
    {
      id: "cat-chicken-mandi",
      name: "مندي الدجاج",
      image: "src/assets/images/mandi_chicken_madhbi_1796223693946.jpg"
    },
    {
      id: "cat-iraqi",
      name: "الأكلات العراقية",
      image: "src/assets/images/iraqi_traditional_dolma_1796223694522.jpg"
    },
    {
      id: "cat-grills",
      name: "المشويات والمسكوف",
      image: "src/assets/images/iraqi_grills_masgouf_1796223695229.jpg"
    },
    {
      id: "cat-drinks-sweets",
      name: "المشروبات والحلويات",
      image: "src/assets/images/iraqi_drinks_kunafa_1796223695578.jpg"
    }
  ],
  meals: [
    /* 1. مندي اللحم والقوزي (9 وجبات) */
    {
      id: "meal-1",
      name: "مندي لحم غنم عراقي (نفر)",
      description:
        "كتف أو رقبة غنم عراقي طازج مطهو ببطء في حفرة المندي على جمر الحطب لمدة 4 ساعات، يقدم فوق تمن بسمتي بالزعفران واللوز والكشمش مع الدقوس والمرق.",
      price: 22000,
      categoryId: "cat-lamb-mandi",
      image: "src/assets/images/mandi_lamb_qoozi_1796223693463.jpg",
      visible: true,
      featured: true
    },
    {
      id: "meal-2",
      name: "قوزي لحم عراقي بالفرن",
      description:
        "قطعة لحم غنم محمرة ومبهرة على الطريقة العراقية الأصيلة تقدم فوق تمن عنبر وبسمتي مزين بالشعرية والمكسرات والزبيب مع مرق الفاصوليا أو البامية.",
      price: 24000,
      categoryId: "cat-lamb-mandi",
      image: "src/assets/images/mandi_lamb_qoozi_1796223693463.jpg",
      visible: true,
      featured: true
    },
    {
      id: "meal-3",
      name: "حنيذ لحم بالمرخ على الأصول",
      description:
        "لحم غنم طري ملفوف بأغصان المرخ العطرية ومطهو على الفحم الهادئ حتى الذوبان، يقدم مع رز مندي مدخن وصلصة الدقوس الحارة.",
      price: 23500,
      categoryId: "cat-lamb-mandi",
      image: "src/assets/images/mandi_lamb_qoozi_1796223693463.jpg",
      visible: true,
      featured: false
    },
    {
      id: "meal-4",
      name: "زربيان لحم بالزعفران",
      description:
        "لحم غنم مطهو مع البطاطا والبهارات العدنية واللبن والزعفران على طبقات رز بسمتي فاخر وبصل مقرمش.",
      price: 21500,
      categoryId: "cat-lamb-mandi",
      image: "src/assets/images/mandi_lamb_qoozi_1796223693463.jpg",
      visible: true,
      featured: false
    },
    {
      id: "meal-5",
      name: "مضغوط لحم غنم بالبهارات",
      description:
        "رز بسمتي متشرب بنكهة مرق اللحم والتوابل الصحيحة والطماطم الطازجة مع قطع لحم غنم طرية وفلفل أخضر مشوي.",
      price: 21000,
      categoryId: "cat-lamb-mandi",
      image: "src/assets/images/mandi_lamb_qoozi_1796223693463.jpg",
      visible: true,
      featured: false
    },
    {
      id: "meal-6",
      name: "مندي ضلع غنم كامل (لشخصين)",
      description:
        "ضلع غنم عراقي كامل متبل بالهيل والكركم والزعفران ومطهو في التنور التراثي، يكفي شخصين مع صينية رز ومرق ودقوس.",
      price: 42000,
      categoryId: "cat-lamb-mandi",
      image: "src/assets/images/mandi_lamb_qoozi_1796223693463.jpg",
      visible: true,
      featured: false
    },
    {
      id: "meal-7",
      name: "مدفون لحم غنم بالتنور",
      description:
        "قطع لحم غنم بالعظم متبلة بالثوم والكمون والبهار العراقي ومطبوخة في ورق القصدير داخل تنور المندي.",
      price: 23000,
      categoryId: "cat-lamb-mandi",
      image: "src/assets/images/mandi_lamb_qoozi_1796223693463.jpg",
      visible: true,
      featured: false
    },
    {
      id: "meal-8",
      name: "كبسة لحم غنم على الحطب",
      description:
        "كبسة لحم غنم غنية بنكهة النومي بصرة والقرفة والقرنفل مع رز طويل الحبة ومكسرات محمصة.",
      price: 20500,
      categoryId: "cat-lamb-mandi",
      image: "src/assets/images/mandi_lamb_qoozi_1796223693463.jpg",
      visible: true,
      featured: false
    },
    {
      id: "meal-9",
      name: "صينية وليمة بيت المندي العائلية",
      description:
        "صينية ضيافة كبيرة تضم نفرين مندي لحم، دجاجة مندي كاملة، رز زعفران باللوز والكشمش، مقبلات، دقوس، وخبز تنور حار.",
      price: 68000,
      categoryId: "cat-lamb-mandi",
      image: "src/assets/images/mandi_hero_feast_1796223692394.jpg",
      visible: true,
      featured: false
    },

    /* 2. مندي الدجاج (8 وجبات) */
    {
      id: "meal-10",
      name: "مندي دجاج مدخن (نصف دجاجة)",
      description:
        "نصف دجاجة طازجة متبلة بالزعفران والهيل ومدخنة داخل برميل المندي فوق رز بسمتي نثري مع صوص الدقوس والثومية.",
      price: 11000,
      categoryId: "cat-chicken-mandi",
      image: "src/assets/images/mandi_chicken_madhbi_1796223693946.jpg",
      visible: true,
      featured: true
    },
    {
      id: "meal-11",
      name: "مندي دجاج كامل (دجاجة كاملة)",
      description:
        "دجاجة كاملة محمرة بنكهة الحطب والزعفران فوق صينية رز بسمتي بالصنوبر والبصل المقرمش، تكفي شخصين مع مرق ودقوس.",
      price: 20000,
      categoryId: "cat-chicken-mandi",
      image: "src/assets/images/mandi_chicken_madhbi_1796223693946.jpg",
      visible: true,
      featured: false
    },
    {
      id: "meal-12",
      name: "مظبي دجاج على الحجر",
      description:
        "نصف دجاجة مسطحة مشوية على حجارة البازلت الساخنة بتتبيلة الأعشاب والفلفل الأسود، تقدم مع رز مندي وصوص الثوم.",
      price: 12000,
      categoryId: "cat-chicken-mandi",
      image: "src/assets/images/mandi_chicken_madhbi_1796223693946.jpg",
      visible: true,
      featured: false
    },
    {
      id: "meal-13",
      name: "دجاج شواية بيت المندي على الفحم",
      description:
        "نصف دجاجة مشوية على الشواية الدوارة متبلة بالليمون والثوم والسماق، تقدم مع رز مبهر أو تمن أبيض وبطاطا.",
      price: 11500,
      categoryId: "cat-chicken-mandi",
      image: "src/assets/images/mandi_chicken_madhbi_1796223693946.jpg",
      visible: true,
      featured: false
    },
    {
      id: "meal-14",
      name: "زربيان دجاج بالزعفران",
      description:
        "قطع دجاج مطهوة مع البطاطا والبهارات العطرية والزبيب على طبقات رز الزربيان الفاخر.",
      price: 12000,
      categoryId: "cat-chicken-mandi",
      image: "src/assets/images/mandi_chicken_madhbi_1796223693946.jpg",
      visible: true,
      featured: false
    },
    {
      id: "meal-15",
      name: "مدفون دجاج بالتنور",
      description:
        "نصف دجاجة محشوة بالخضار والتوابل الشرقية ومطهوة بالبخار داخل التنور حتى تتفتت طراوة، تقدم مع الرز والدقوس.",
      price: 12500,
      categoryId: "cat-chicken-mandi",
      image: "src/assets/images/mandi_chicken_madhbi_1796223693946.jpg",
      visible: true,
      featured: false
    },
    {
      id: "meal-16",
      name: "مضغوط دجاج بالبهارات العراقية",
      description:
        "رز طويل الحبة مطهو في قدر الضغط مع الدجاج الطازج والطماطم والفلفل الحار ومرق البهارات.",
      price: 11500,
      categoryId: "cat-chicken-mandi",
      image: "src/assets/images/mandi_chicken_madhbi_1796223693946.jpg",
      visible: true,
      featured: false
    },
    {
      id: "meal-17",
      name: "تمن ودجاج محمر بالزبد العراقي",
      description:
        "دجاج محمر مقرمش يقدم على تمن عنبر عراقي بالشعرية واللوز مع خيار لبن وطرشي عراقي.",
      price: 11500,
      categoryId: "cat-chicken-mandi",
      image: "src/assets/images/mandi_chicken_madhbi_1796223693946.jpg",
      visible: true,
      featured: false
    },

    /* 3. الأكلات العراقية (10 وجبات) */
    {
      id: "meal-18",
      name: "دولمة عراقية بدبس الرمان واللحم",
      description:
        "ورق عنب، بصل، سلق، فلفل، وباذنجان محشوة بالتمن واللحم المفروم والشبنت، مطهوة بدبس الرمان والليمون ومقدمة مع الضلوع.",
      price: 15000,
      categoryId: "cat-iraqi",
      image: "src/assets/images/iraqi_traditional_dolma_1796223694522.jpg",
      visible: true,
      featured: true
    },
    {
      id: "meal-19",
      name: "تشريب لحم أحمر عراقي",
      description:
        "خبز تنور عراقي مقطع ومشرب بمرق الطماطم واللحم الغني بالحمص والبطاطا والنومي بصرة تعلوه قطع لحم غنم طرية.",
      price: 16500,
      categoryId: "cat-iraqi",
      image: "src/assets/images/iraqi_traditional_dolma_1796223694522.jpg",
      visible: true,
      featured: false
    },
    {
      id: "meal-20",
      name: "تشريب لحم أصفر بالنومي بصرة",
      description:
        "التشريب البغدادي الأصفر بالكركم والحمص وقطع لحم الغنم بالعظم فوق خبز التنور الحار مع البصل الأخضر والطرشي.",
      price: 16500,
      categoryId: "cat-iraqi",
      image: "src/assets/images/iraqi_traditional_dolma_1796223694522.jpg",
      visible: true,
      featured: false
    },
    {
      id: "meal-21",
      name: "برياني لحم عراقي بالشعرية",
      description:
        "تمن بسمتي مبهر بالدارسين والهيل مع الشعرية المحمصة، البطاطا، البازلاء، الكشمش، اللوز، وقطع لحم الغنم المحمرة.",
      price: 18500,
      categoryId: "cat-iraqi",
      image: "src/assets/images/iraqi_traditional_dolma_1796223694522.jpg",
      visible: true,
      featured: false
    },
    {
      id: "meal-22",
      name: "دليمية عراقية باللحم والتشريب",
      description:
        "طبقات من خبز التنور والتشريب وتمن العنبر العراقي تعلوها قطع لحم الغنم المسلوقة والمكسرات مع الفلفل الحار.",
      price: 22500,
      categoryId: "cat-iraqi",
      image: "src/assets/images/iraqi_traditional_dolma_1796223694522.jpg",
      visible: true,
      featured: false
    },
    {
      id: "meal-23",
      name: "باجة عراقية أصلية (نفر)",
      description:
        "كوارع ولسان ولحم رأس مطهو لساعات على نار هادئة، يقدم مع خبز التنور المشرب بالمرق والثوم والليمون والطرشي.",
      price: 19000,
      categoryId: "cat-iraqi",
      image: "src/assets/images/iraqi_traditional_dolma_1796223694522.jpg",
      visible: true,
      featured: false
    },
    {
      id: "meal-24",
      name: "تمن وقيمة نجفية",
      description:
        "مرق القيمة النجفية الأصيل باللحم المهروس والحمص والدارسين والنومي بصرة يقدم مع تمن عنبر بالزعفران.",
      price: 14000,
      categoryId: "cat-iraqi",
      image: "src/assets/images/iraqi_traditional_dolma_1796223694522.jpg",
      visible: true,
      featured: false
    },
    {
      id: "meal-25",
      name: "تمن باقلاء باللحم والشبت",
      description:
        "تمن عنبر مطهو مع الباقلاء الخضراء والشبت الطازج والزبد، يقدم مع قطعة لحم غنم طرية ولبن أربيل.",
      price: 17500,
      categoryId: "cat-iraqi",
      image: "src/assets/images/iraqi_traditional_dolma_1796223694522.jpg",
      visible: true,
      featured: false
    },
    {
      id: "meal-26",
      name: "مرق بامية عراقي باللحم والثوم",
      description:
        "بامية عراقية مطهوة بعصير الطماطم الطازج والثوم وفصوص لحم الغنم، تقدم مع تمن عنبر أبيض أو خبز تنور.",
      price: 15500,
      categoryId: "cat-iraqi",
      image: "src/assets/images/iraqi_traditional_dolma_1796223694522.jpg",
      visible: true,
      featured: false
    },
    {
      id: "meal-27",
      name: "مطبق سمك زبيدي بالبهارات البصرية",
      description:
        "سمك زبيدي مقرمش متبل بالكزبرة والكركم والنومي بصرة يقدم فوق تمن عنبر بالبصل المكرمل والتمر الهندي.",
      price: 21000,
      categoryId: "cat-iraqi",
      image: "src/assets/images/iraqi_traditional_dolma_1796223694522.jpg",
      visible: true,
      featured: false
    },

    /* 4. المشويات والمسكوف والمقبلات (9 وجبات) */
    {
      id: "meal-28",
      name: "سمك مسكوف عراقي على الحطب (كيلو ونصف)",
      description:
        "سمك كارب عراقي حي يفتح من الظهر ويشوى عمودياً أمام نار الحطب بالملح والليمون والتمر الهندي، يقدم مع الصمون والطرشي والسلطة.",
      price: 28000,
      categoryId: "cat-grills",
      image: "src/assets/images/iraqi_grills_masgouf_1796223695229.jpg",
      visible: true,
      featured: true
    },
    {
      id: "meal-29",
      name: "كباب عراقي على الفحم (نفر 4 أسياخ)",
      description:
        "لحم غنم مفروم باليد مع الليّة على الطريقة البغدادية، مشوي على جمر الفحم ويقدم مع الطماطم المشوية، البصل بالسماق، وخبز التنور.",
      price: 15000,
      categoryId: "cat-grills",
      image: "src/assets/images/iraqi_grills_masgouf_1796223695229.jpg",
      visible: true,
      featured: false
    },
    {
      id: "meal-30",
      name: "تكة لحم غنم عراقي (4 أسياخ)",
      description:
        "مكعبات لحم غنم طرية متبلة بالخل والفلفل الأسود مشوية على الفحم مع الليّة والبصل المشوي والسمون العراقي.",
      price: 17000,
      categoryId: "cat-grills",
      image: "src/assets/images/iraqi_grills_masgouf_1796223695229.jpg",
      visible: true,
      featured: false
    },
    {
      id: "meal-31",
      name: "مشويات بيت المندي المشكلة (نفر كبير)",
      description:
        "تشكيلة فاخرة تضم 2 سيخ كباب عراقي، 2 سيخ تكة لحم، 1 سيخ معلاق، وسيخ تكة دجاج مع مقبلات وخبز تنور.",
      price: 24000,
      categoryId: "cat-grills",
      image: "src/assets/images/iraqi_grills_masgouf_1796223695229.jpg",
      visible: true,
      featured: false
    },
    {
      id: "meal-32",
      name: "تكة دجاج مشوي على الفحم",
      description:
        "قطع صدور وأفخاذ دجاج متبلة بالزبادي والليمون والثوم مشوية على الفحم مع ثومية وبطاطا وخبز حار.",
      price: 12000,
      categoryId: "cat-grills",
      image: "src/assets/images/iraqi_grills_masgouf_1796223695229.jpg",
      visible: true,
      featured: false
    },
    {
      id: "meal-33",
      name: "معلاق غنم مشوي على الجمر",
      description:
        "كبد وقلب غنم طازج متبل بالكمون والبهارات العراقية ومشوي على الفحم مع الطماطم والبصل.",
      price: 14500,
      categoryId: "cat-grills",
      image: "src/assets/images/iraqi_grills_masgouf_1796223695229.jpg",
      visible: true,
      featured: false
    },
    {
      id: "meal-34",
      name: "صينية مقبلات عراقية مشكلة",
      description:
        "حمص بالطحينة، جاجيك بالخيار والنعناع، بابا غنوج بالرمان، تبولة، طرشي عنبة عراقي، وزيتون متبل.",
      price: 7000,
      categoryId: "cat-grills",
      image: "src/assets/images/iraqi_grills_masgouf_1796223695229.jpg",
      visible: true,
      featured: false
    },
    {
      id: "meal-35",
      name: "شوربة عدس عراقية بالنومي بصرة",
      description:
        "شوربة عدس ساخنة بالكمون والكركم والنومي بصرة تقدم مع قطع خبز التنور المحمص والليمون.",
      price: 3500,
      categoryId: "cat-grills",
      image: "src/assets/images/iraqi_grills_masgouf_1796223695229.jpg",
      visible: true,
      featured: false
    },
    {
      id: "meal-36",
      name: "سلطة جرجير بالرمان ودبس الرمان",
      description:
        "أوراق جرجير طازجة مع حبات الرمان، الجوز، شرائح البصل الأحمر، وصوص الليمون ودبس الرمان.",
      price: 4500,
      categoryId: "cat-grills",
      image: "src/assets/images/iraqi_grills_masgouf_1796223695229.jpg",
      visible: true,
      featured: false
    },

    /* 5. المشروبات والحلويات (9 وجبات) */
    {
      id: "meal-37",
      name: "لبن شنينة عراقي بالنعناع (كبير)",
      description:
        "لبن أربيل المثلج المخفوق مع النعناع البري الطازج ورشة ملح، الرفيق المثالي لأطباق المندي والقوزي.",
      price: 2500,
      categoryId: "cat-drinks-sweets",
      image: "src/assets/images/iraqi_drinks_kunafa_1796223695578.jpg",
      visible: true,
      featured: false
    },
    {
      id: "meal-38",
      name: "قوري شاي مهيل عراقي على الفحم",
      description:
        "شاي عراقي مخدر على الطريقة البغدادية بالهيل العطري، يقدم في استكانات زجاجية تقليدية.",
      price: 3000,
      categoryId: "cat-drinks-sweets",
      image: "src/assets/images/iraqi_drinks_kunafa_1796223695578.jpg",
      visible: true,
      featured: false
    },
    {
      id: "meal-39",
      name: "عصير زبيب عراقي مثلج",
      description:
        "عصير الزبيب الأسود الطبيعي المحضّر يومياً مع لمسة نعناع وثلج مجروش.",
      price: 3500,
      categoryId: "cat-drinks-sweets",
      image: "src/assets/images/iraqi_drinks_kunafa_1796223695578.jpg",
      visible: true,
      featured: false
    },
    {
      id: "meal-40",
      name: "شربت نومي بصرة منعش",
      description:
        "مشروب نومي بصرة تقليدي بارد ومتوازن بين الحموضة والحلاوة لإرواء العطش بعد الوجبات الدسمة.",
      price: 3000,
      categoryId: "cat-drinks-sweets",
      image: "src/assets/images/iraqi_drinks_kunafa_1796223695578.jpg",
      visible: true,
      featured: false
    },
    {
      id: "meal-41",
      name: "كنافة نابلسية ساخنة بالفستق",
      description:
        "كنافة ذهبية مقرمشة محشوة بالجبن العكاوي الذائب ومسقية بالقطر الدافئ والفستق الحلبي المجروش.",
      price: 8000,
      categoryId: "cat-drinks-sweets",
      image: "src/assets/images/iraqi_drinks_kunafa_1796223695578.jpg",
      visible: true,
      featured: true
    },
    {
      id: "meal-42",
      name: "بقلاوة عراقية بالفستق والهيل",
      description:
        "رقائق عجين مقرمشة بالسمن الحر محشوة بالفستق الحلبي الفاخر وبنكهة الهيل وماء الورد.",
      price: 7500,
      categoryId: "cat-drinks-sweets",
      image: "src/assets/images/iraqi_drinks_kunafa_1796223695578.jpg",
      visible: true,
      featured: false
    },
    {
      id: "meal-43",
      name: "دهينة نجفية أصلية بالجوز",
      description:
        "حلوى الدهينة النجفية الشهيرة المحضّرة بالدهن الحر، الهيل، جوز الهند، والجوز المحمص.",
      price: 6500,
      categoryId: "cat-drinks-sweets",
      image: "src/assets/images/iraqi_drinks_kunafa_1796223695578.jpg",
      visible: true,
      featured: false
    },
    {
      id: "meal-44",
      name: "زردة عراقية بالزعفران واللوز",
      description:
        "حلوى الزردة العراقية الدافئة بالرز والزعفران وماء الورد مزينة باللوز المحمص والدارسين.",
      price: 5500,
      categoryId: "cat-drinks-sweets",
      image: "src/assets/images/iraqi_drinks_kunafa_1796223695578.jpg",
      visible: true,
      featured: false
    },
    {
      id: "meal-45",
      name: "مشروبات غازية مثلجة ومياه",
      description:
        "تشكيلة مشروبات غازية باردة أو مياه معدنية تقدم مع شرائح الليمون والثلج.",
      price: 1500,
      categoryId: "cat-drinks-sweets",
      image: "src/assets/images/iraqi_drinks_kunafa_1796223695578.jpg",
      visible: true,
      featured: false
    }
  ]
};
