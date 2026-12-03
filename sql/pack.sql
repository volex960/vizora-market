alter table public.products add column if not exists buy_url text default '';
delete from public.products where slug in ('pack-ai-video-prompts','pack-video-scripts');
insert into public.products(slug,title,title_ar,summary,summary_ar,description,description_ar,category,price,currency,tags,features,features_ar,thumbnail_url,buy_url,featured,author_id,status,version) values
('pack-ai-video-prompts','AI Video Prompt Pack: 50 ready prompts','حزمة برومبتات الفيديو بالذكاء الاصطناعي — 50 برومبت جاهز',
 'A practical Arabic pack for making AI video ads without starting from zero. 50 English prompts with Arabic notes, ready for Veo, Runway, Kling and ElevenLabs.',
 'حزمة عملية بالعربي لصناعة فيديو إعلاني بالذكاء الاصطناعي، من غير ما تبدأ من الصفر. ٥٠ برومبت بالإنجليزي مع شرح عربي لكل واحد.',
 E'50 prompts written in English (the tools read them more accurately) with an Arabic note for each: when to use it, which tool fits, and the camera, duration and aspect ratio settings.\n\nPDF file delivered after purchase on Gumroad. No refunds after download.',
 E'٥٠ برومبت مكتوبة بالإنجليزي (لأن الأدوات بتفهمها أدق) مع شرح عربي لكل واحد: إمتى تستخدمه، وأنهي أداة، وإيه إعدادات الكاميرا والمدة ونسبة الشاشة.\n\nالمنتج ملف PDF بيتحمّل بعد الشراء من Gumroad، ومفيش استرجاع بعد التحميل.',
 'add-ons',12,'USD',ARRAY['AI video','Prompts','Veo','Runway','Kling','PDF']::text[],
 ARRAY['10 product-ad prompts (perfume, coffee, watch, food, skincare, electronics)','8 company and place intro video prompts','10 hook prompts for Reels and TikTok','8 Arabic scenes and settings (souk, desert, majlis, corniche, city)','6 avatar and talking-character prompts','8 B-roll and transition prompts for editing','ElevenLabs voice prompts, a blank template and a pre-publish checklist']::text[],
 ARRAY['١٠ برومبتات إعلانات منتجات (عطر، قهوة، ساعة، أكل، عناية، إلكترونيات)','٨ برومبتات فيديو تعريفي لشركة أو مكان','١٠ برومبتات هوك للريلز والتيك توك','٨ مشاهد وبيئات عربية (سوق، صحراء، مجلس، كورنيش، مدينة)','٦ برومبتات أفاتار وشخصيات ناطقة','٨ برومبتات B-roll وانتقالات للمونتاج','برومبتات صوت لـ ElevenLabs + قالب فارغ + قائمة تحقق قبل النشر']::text[],
 'thumbs/pack-ai-video-prompts.jpg','https://ghazali3.gumroad.com/l/tcuhum',true,(select id from auth.users where email='volex96@gmail.com'),'approved','1.0'),
('pack-video-scripts','20 Ready Short-Video Scripts + 5 Templates','٢٠ سكريبت فيديو قصير جاهز + ٥ قوالب',
 '20 copy-ready scripts in simple Modern Standard Arabic: a 3-second hook, specific shots and one clear call to action.',
 '٢٠ سكريبت جاهز للنسخ بالعربي الفصيح البسيط: هوك ٣ ثواني، مشاهد محددة، وإغلاق بطلب واحد واضح.',
 E'For business owners filming their own content and freelancers who need to start fast on a client deliverable. All scripts share one structure.\n\n12-page PDF delivered after purchase on Gumroad. For personal and commercial use by the buyer; no reselling as a file. No refunds after download.',
 E'للي بيصوّر محتوى لنشاطه، وللفريلانسر اللي محتاج يبدأ بسرعة في شغل عميل. كل السكريبتات على نفس الهيكل.\n\nملف PDF من ١٢ صفحة بيتحمّل بعد الشراء من Gumroad. للاستخدام الشخصي والتجاري لصاحبه، وممنوع إعادة بيعه كملف. مفيش استرجاع بعد التحميل.',
 'add-ons',9,'USD',ARRAY['Video scripts','Arabic','Templates','PDF']::text[],
 ARRAY['15 scripts for real sectors: tourism and umrah, restaurants and cafes, clinics, real estate, online stores, local services','Each script: hook, shot description, full voiceover, on-screen text and closing','5 fill-in templates you complete in minutes','10 ready Arabic hooks','Quick production table and pre-publish checklist']::text[],
 ARRAY['١٥ سكريبت لقطاعات حقيقية: سياحة وعمرة، مطاعم وكافيهات، عيادات، عقارات، متاجر إلكترونية، خدمات محلية','لكل سكريبت: الهوك، وصف المشاهد، النص الصوتي كامل، النص على الشاشة، والإغلاق','٥ قوالب تعبّيها في دقايق','١٠ هوكات عربية جاهزة','جدول إنتاج سريع + قائمة تحقق قبل النشر']::text[],
 'thumbs/pack-video-scripts.jpg','https://ghazali3.gumroad.com/l/jgodct',true,(select id from auth.users where email='volex96@gmail.com'),'approved','1.0');
