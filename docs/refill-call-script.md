# Refill Camp: call script to confirm refill points

Use this to phone or WhatsApp each place in `data/refill-points.json`. A place shows in the app only after a call confirms it **and** the place says yes to being listed.

## Before you call

- Call during the place's opening hours, from the school or team phone, with your teacher's OK.
- Give only your first name and your school. Don't share anything else about yourself.
- Some numbers are mobiles taken from map listings. Start by asking "Is this [place name]?" If it's a private person, say sorry, end the call and write "wrong number".
- Don't write down the name of the person who answered. Write only the answers and your own initials.
- Be polite and quick. If they're busy, ask when to call back.

## English (phone)

> Hello, good morning / good afternoon. Is this **[place name]**?
>
> My name is **[first name]** from **[school name]**. We are a school team in the **Tatweer Hackathon**. We are making a free app called **Refill Camp**. It helps families who camp in Liwa use big 5-gallon water jugs instead of lots of small plastic bottles. Do you have two minutes for five quick questions?

1. Do you sell 5-gallon (18.9 litre) water jugs? Do you refill or exchange empty jugs?
2. How much is a refill or exchange? How much is a new jug, or the bottle deposit?
3. What are your opening hours, including Friday and the weekend?
4. Do you deliver to camps at Tal Moreeb or in Liwa? If yes: how do people order (phone, WhatsApp or app), on which days, and is there a minimum order or a delivery fee?
5. May we show your business name, location and phone number in our free school app? Which number should we show?

> Thank you very much for your time. We will only show what you agreed to.

## English (WhatsApp)

> Hello, is this [place name]? I'm [first name] from [school name], a school team in the Tatweer Hackathon. We're making a free app, Refill Camp, that helps families camping in Liwa use big 5-gallon water jugs instead of small plastic bottles. Could you answer 5 quick questions?
> 1) Do you sell 5-gallon jugs, and do you refill or exchange empty ones?
> 2) Price of a refill/exchange, and of a new jug or deposit?
> 3) Opening hours, including Friday and the weekend?
> 4) Do you deliver to camps at Tal Moreeb or Liwa? How do people order, which days, any minimum or fee?
> 5) May we show your name, location and phone number in our free school app? Which number should we show?
> Thank you!

## العربية (هاتف)

> السلام عليكم، صباح الخير / مساء الخير. هل هذا **[اسم المحل]**؟
>
> معك **[الاسم الأول]** من **[اسم المدرسة]**. نحن فريق مدرسي مشارك في **هاكاثون تطوير**. نعمل على تطبيق مجاني اسمه **«ريفيل كامب» (Refill Camp)**، يساعد العائلات التي تخيّم في ليوا على استخدام قوارير المياه الكبيرة سعة 5 جالون بدلاً من العبوات البلاستيكية الصغيرة الكثيرة. هل لديكم دقيقتان لخمسة أسئلة سريعة؟

1. هل تبيعون قوارير مياه سعة 5 جالون (18.9 لتر)؟ وهل تعيدون تعبئة القوارير الفارغة أو تستبدلونها؟
2. كم سعر إعادة التعبئة أو الاستبدال؟ وكم سعر القارورة الجديدة أو مبلغ التأمين؟
3. ما أوقات العمل لديكم، بما في ذلك يوم الجمعة وعطلة نهاية الأسبوع؟
4. هل توصلون إلى المخيمات في تل مرعب أو في ليوا؟ إذا كان الجواب نعم: كيف يطلب الناس (اتصال أو واتساب أو تطبيق)؟ وفي أي أيام؟ وهل يوجد حد أدنى للطلب أو رسوم توصيل؟
5. هل تسمحون لنا بعرض اسم محلكم وموقعه ورقم هاتفه في تطبيقنا المدرسي المجاني؟ وأي رقم تفضلون أن نعرضه؟

> شكراً جزيلاً على وقتكم. لن نعرض إلا ما وافقتم عليه.

## العربية (واتساب)

> السلام عليكم، هل هذا [اسم المحل]؟ معك [الاسم الأول] من [اسم المدرسة]، فريق مدرسي مشارك في هاكاثون تطوير. نعمل على تطبيق مجاني اسمه «ريفيل كامب» يساعد العائلات التي تخيّم في ليوا على استخدام قوارير المياه الكبيرة سعة 5 جالون بدلاً من العبوات البلاستيكية الصغيرة. هل يمكنكم الإجابة عن 5 أسئلة سريعة؟
> 1) هل تبيعون قوارير 5 جالون، وهل تعيدون تعبئة الفارغة أو تستبدلونها؟
> 2) كم سعر التعبئة أو الاستبدال، وكم سعر القارورة الجديدة أو التأمين؟
> 3) ما أوقات العمل، بما في ذلك الجمعة وعطلة نهاية الأسبوع؟
> 4) هل توصلون إلى المخيمات في تل مرعب أو ليوا؟ كيف يتم الطلب، وفي أي أيام، وهل يوجد حد أدنى أو رسوم؟
> 5) هل تسمحون لنا بعرض اسمكم وموقعكم ورقم هاتفكم في تطبيقنا المدرسي المجاني؟ وأي رقم تفضلون؟
> شكراً لكم!

## After the call

- Change a point to `"status": "confirmed"` with `"confirmed_on": "YYYY-MM-DD"` **only if** they sell or refill big jugs (or deliver them) **and** they said yes to question 5.
- Put the new price, hours and delivery answers in that point's `notes`. Fix `offers`, `phone` and `whatsapp` if the answers changed them.
- If they said no to listing, or it was a wrong number, leave it `"unconfirmed"` and write why in `notes`.

## Call log

Answers: 5-gallon yes/no, price, hours, delivers to Moreeb/Liwa and how. Permission: yes/no to question 5. Initials: the caller's initials only.

| Place (id) | Date called | Answers | Permission (yes/no) | Caller initials |
|---|---|---|---|---|
| moreeb-festival-camp-refill-stations | | | | |
| ma-hawa-baynunah | | | | |
| al-dhafra-coop-liwa-mezairaa | | | | |
| spar-express-liwa-mezairaa | | | | |
| al-dhafra-coop-bateen-liwa | | | | |
| al-mouid-grocery-hameem | | | | |
| romana-water-madinat-zayed | | | | |
| mai-al-dhafra-madinat-zayed | | | | |
| pure-sip-water-madinat-zayed | | | | |
| liwa-drinking-water-warehouse-madinat-zayed | | | | |
| al-ain-water-store-madinat-zayed | | | | |
| lulu-al-dhafra-mall-madinat-zayed | | | | |
| al-dhafra-coop-madinat-zayed | | | | |
| lulu-express-ghayathi | | | | |
| al-dhafra-coop-ghayathi | | | | |
| lulu-al-dhannah-mall-ruwais | | | | |
| lulu-express-ruwais | | | | |
| al-ain-water-delivery | | | | |
| nestle-pure-life-delivery | | | | |
| oasis-water-delivery | | | | |
| liwa-drinking-water-mussaffah | | | | |

No phone number yet: for `moreeb-festival-camp-refill-stations`, ask the festival organisers or Liwa Sports Club; for `al-ain-water-store-madinat-zayed`, ask Al Ain Water on 800 25246.
