import type { Lang } from '../i18n';
import { yearsInBusiness } from './company';

/**
 * About page (Về Việt Sơn, /ve-viet-son · /en/about): every text of the page, vi / en.
 * Structure (user, Figma wireframe 794:31680 "V5 / 05 — Về chúng tôi"): intro + video, vision / mission / core values,
 * milestones, capabilities, certificates & partners, closing call. Brief of 2026-12-17 (user): the voice speaks to the
 * investor; the CEO's open letter after the intro, the capabilities as three steps, and the team after them. Figures as on the home page (demo, real numbers).
 * `\n` = line break.
 */
type L = Record<Lang, string>;

export const about = {
  meta: {
    title: { vi: 'Về Việt Sơn — Tổng thầu EPC & Kết cấu thép từ 2004', en: 'About Viet Son — EPC contractor & steel structures since 2004' } as L,
    description: {
      vi: 'Việt Sơn tự thiết kế, gia công tại nhà máy riêng KCN Việt Hương II và lắp dựng nhà xưởng thép từ 2004: đúng kỹ thuật, không phát sinh, không trễ tiến độ.', en: 'Since 2004 Viet Son has designed, fabricated in its own Viet Huong II factory and erected steel factories: built to spec, no overruns, no delays.',
    } as L,
  },
  hero: {
    label: { vi: 'Về Việt Sơn', en: 'About Viet Son' } as L,
    // Figma 821:7085 (2026-12-18): the photo, the label, the title at column 7, "scroll down"
    title: { vi: 'Tự chủ cho\nmọi công đoạn.\nĐúng hẹn cùng bạn.', en: 'Self-reliant at\nevery stage.\nOn time, with you.' } as L,
    scroll: { vi: 'Scroll down', en: 'Scroll down' } as L,
    // the background video, the About page's own (user swaps the files in public/assets/about/hero/: video.mp4 and
    // its first frame poster.webp; for now a copy of the home section 4 video)
    video: '/assets/about/hero/video.mp4',
    poster: '/assets/about/hero/poster.webp',
  },
  // the intro under the hero (Figma 822:7347, laid out and moving as telhaclarke.com.au's "01 Studio", user): the team
  // photo, the label and the investor's three worries; the statement; the pledge
  intro: {
    label: { vi: 'Về Việt Sơn', en: 'About Viet Son' } as L,
    img: '/assets/about/team.webp',
    imgAlt: { vi: 'Đội ngũ Việt Sơn tại văn phòng', en: 'The Viet Son team at the office' } as L,
    // the investor's three worries (right to the drawings, no extra costs, no delay) and why Viet Son can promise it
    lead: {
      vi: 'Đúng kỹ thuật. Không phát sinh. Không trễ tiến độ. Ba điều bạn lo nhất, Việt Sơn trả lời bằng cách tự làm từng khâu: bản vẽ của kỹ sư mình, cấu kiện từ nhà máy riêng tại KCN Việt Hương II, và đội lắp dựng của chính Việt Sơn.', en: 'Built to spec. No cost overruns. No delays. Your three biggest worries, answered by doing every step ourselves: drawings by our engineers, members from our own factory in Viet Huong II Industrial Park, erection by our own crews.',
    } as L,
    statement: {
      vi: 'Bạn ký một hợp đồng. Từ thiết kế, gia công tại nhà máy đến lắp dựng ngoài công trường — không qua trung gian, chỉ một đầu mối chịu trách nhiệm: Việt\u00a0Sơn.',
      en: 'You sign one contract. From design and factory fabrication to erection on site — no middlemen, one party answers for it all: Viet\u00a0Son.',
    } as L,
    pledgeTag: { vi: 'Lời cam kết', en: 'Our pledge' } as L,
    pledge: {
      vi: 'Bản vẽ đã duyệt, ngân sách đã chốt, tiến độ đã hẹn — không phát sinh ngoài kế hoạch, không đùn đẩy trách nhiệm, chúng tôi sẽ giữ.',
      en: 'The drawings approved, the budget agreed, the schedule promised — no costs outside the plan, no passing the buck: we will keep them.',
    } as L,
  },
  // the CEO's open letter (Figma 826:7830): an A4 sheet in the CEO's hand (Allura) over a marquee of the three
  // values; it unfolds from three folds with the scroll, as the clients' letter popup (user). Text as in Figma
  letter: {
    heading: { vi: 'Thư ngỏ', en: 'Open letter' } as L,
    year: '/2026',
    marquee: [{ vi: 'Chất lượng', en: 'Quality' }, { vi: 'Đúng tiến độ', en: 'On schedule' }, { vi: 'An toàn', en: 'Safety' }] as L[],
    greeting: { vi: 'Kính gửi Quý khách hàng và Quý đối tác,', en: 'Dear clients and partners,' } as L,
    body: [
      {
        vi: `Ngày 29/01/2004, Việt Sơn dựng những nhà xưởng thép đầu tiên với một niềm tin giản dị: khi giao cho chúng tôi một công trình, chủ đầu tư giao cả kế hoạch kinh doanh của mình, hơn ${yearsInBusiness} năm và hơn 250 dự án sau, niềm tin ấy vẫn vậy, vì thế chúng tôi không giao khâu nào cho người khác: kỹ sư Việt Sơn tự thiết kế, cấu kiện được gia công và kiểm định tại nhà máy riêng ở KCN Việt Hương II, và chính đội ngũ của chúng tôi lắp dựng.`,
        en: `On 29 January 2004 Viet Son raised its first steel factories on a simple belief: when an owner hands us a building, they hand us their business plan. More than ${yearsInBusiness} years and 250 projects later, that belief has not changed. So we hand no step to anyone else: our engineers design, our Viet Huong II factory fabricates and tests, our own crews erect.`,
      },
      {
        vi: 'Khi một đơn vị làm từ đầu đến cuối, không còn chỗ để đổ lỗi, chỉ còn trách nhiệm. Mọi khâu ấy được quản lý theo ISO 9001 và ISO 45001. Thay mặt toàn thể Việt Sơn, tôi cam kết với Quý vị giữ trọn từng điều đã ghi trong hợp đồng, từ ngày khởi công đến ngày bàn giao.',
        en: 'When one company does it all, there is no one else to blame, only responsibility. Every step runs to ISO 9001 and ISO 45001. On behalf of all of Viet Son, I give you my word that we will keep every line of the contract, from groundbreaking to handover.',
      },
    ] as L[],
    sign: {
      photo: '/assets/about/ceo.webp',
      img: '/assets/about/sign.svg',
      name: { vi: 'Lưu Đức Sơn', en: 'Lưu Đức Sơn' } as L,
      role: { vi: 'Tổng Giám đốc', en: 'Chief Executive Officer' } as L,
    },
  },
  // who we are: one statement, its tail in grey (motiveone.com); then the vision and the mission on a pinned screen,
  // a photo each (unitedcarriers.com); the values follow as rows, under their own heading
  vision: {
    label: { vi: '[ Một đầu mối ]', en: '[ One party ]' } as L,
    vmLabel: { vi: 'Tầm nhìn & Sứ mệnh', en: 'Vision & Mission' } as L,
    statement: {
      vi: 'Bạn ký một hợp đồng. Từ bản vẽ, nhà máy đến công trường,', en: 'You sign one contract. From drawings and factory to site,',
    } as L,
    statementTail: { vi: 'chỉ một đầu mối: Việt\u00a0Sơn.', en: 'one party answers for it: Viet\u00a0Son.' } as L,
    title: { vi: 'Giá trị không để\ntreo trên tường.\nNó nằm ở từng mối hàn\nvà mốc bàn giao.', en: 'Values don’t hang\non a wall.\nThey are in every weld\nand every handover.' } as L,
    cards: [
      {
        tag: { vi: 'Tầm nhìn', en: 'Vision' } as L,
        img: '/assets/about/vm-vision.webp', // Figma 832:7863
        title: { vi: 'Tổng thầu EPC kết cấu thép được tin chọn hàng đầu Việt Nam.', en: 'The most trusted steel-structure EPC contractor in Vietnam.' } as L,
        body: {
          vi: 'Trở thành đơn vị nhà đầu tư trong và ngoài nước chọn trước tiên cho nhà máy, kho bãi và công trình công nghiệp quy mô lớn tại Việt Nam và khu vực.',
          en: 'To be the first choice of domestic and foreign investors for large factories, warehouses and industrial buildings in Vietnam and the region.',
        } as L,
      },
      {
        tag: { vi: 'Sứ mệnh', en: 'Mission' } as L,
        img: '/assets/about/vm-mission.webp', // Figma 832:8027
        title: { vi: 'Đúng thiết kế, đúng ngân sách, đúng hẹn.', en: 'To the design, to the budget, on time.' } as L,
        body: {
          vi: 'Để mỗi chủ đầu tư nhận một công trình đúng như bản vẽ đã duyệt, trong ngân sách đã chốt, vào ngày đã hẹn, và vận hành được ngay.', en: 'So every owner receives the building as approved, within the agreed budget, on the agreed day, ready to run.',
        } as L,
      },
    ],
    valuesLabel: { vi: '[ Giá trị cốt lõi ]', en: '[ Core values ]' } as L,
    values: [
      { icon: 'quality', title: { vi: 'Chất lượng', en: 'Quality' } as L, body: { vi: 'Mọi cấu kiện được cắt, hàn và kiểm định NDT ngay tại nhà máy KCN Việt Hương II trước khi rời xưởng; kiểm soát theo ISO 9001 từ bản vẽ đến nghiệm thu.', en: 'Every member is cut, welded and NDT-tested in our Viet Huong II factory before it leaves; controlled to ISO 9001 from drawing to acceptance.' } as L },
      { icon: 'schedule', title: { vi: 'Đúng tiến độ', en: 'On schedule' } as L, body: { vi: 'Không phụ thuộc thầu phụ: người Việt Sơn thiết kế, gia công và lắp dựng, nên mốc bàn giao đã hứa là mốc chúng tôi tự nắm.', en: 'No subcontractor in the chain: Viet Son’s own people design, fabricate and erect, so the handover date we promise is ours to keep.' } as L },
      { icon: 'safety', title: { vi: 'An toàn', en: 'Safety' } as L, body: { vi: 'Công trường vận hành theo hệ thống quản lý ISO 45001, quy trình HSE nghiêm ngặt và giám sát an toàn trực tiếp; không đánh đổi an toàn lấy tiến độ.', en: 'Sites run to an ISO 45001 management system, strict HSE procedures and on-site safety supervision; safety is never traded for speed.' } as L },
    ],
  },
  story: {
    label: { vi: '[ Chặng đường ]', en: '[ Milestones ]' } as L,
    title: { vi: 'Từ nhà xưởng đầu tiên\nđến tổng thầu EPC', en: 'From our first factory\nto EPC contractor' } as L,
    lead: {
      vi: 'Công ty Cổ phần Xây lắp Công nghiệp Việt Sơn thành lập ngày 29/01/2004. Những năm đầu là các nhà máy như Dầu Nhà Bè, Bia Zorok, Pacific Zipper; sau đó Việt Sơn mở rộng sang showroom, siêu thị, rồi các dự án tổng thầu cho Fashion Garments, Vingroup, Behn Meyer Agricare.',
      en: 'Viet Son Industrial Construction JSC was founded on 29 January 2004. The first years brought factories such as Nha Be Oil, Zorok Brewery and Pacific Zipper; Viet Son then moved into showrooms and supermarkets, and on to turnkey projects for Fashion Garments, Vingroup and Behn Meyer Agricare.',
    } as L,
    // Figma 832:8581 (2026-12-18): the heading row with the arrows, one card per period, the ruler 2004 → this year.
    // A card: the years, a photo (or the logo on blue: logo), the title (`\n` line break, *…* in grey) with an optional
    // caption above it (pre), the text
    heading: { vi: 'Chặng đường phát triển', en: 'Our journey' } as L,
    prev: { vi: 'Trước', en: 'Previous' } as L,
    next: { vi: 'Tiếp', en: 'Next' } as L,
    steps: [
      { year: { vi: '2004', en: '2004' } as L, img: '/assets/about/hist/2004.webp', logo: false,
        pre: null as L | null,
        title: { vi: '29/01/2004\n*Thành lập* Việt Sơn', en: '29 Jan 2004\n*Founding of* Viet Son' } as L,
        body: { vi: 'Khởi đầu hành trình với mục tiêu mang đến những giải pháp nhà xưởng kết cấu thép bền vững và đúng tiến độ cho khách hàng công nghiệp.', en: 'The journey begins: steel-structure factories that last and are delivered on time, for industrial clients.' } as L },
      { year: { vi: '2004–2008', en: '2004–2008' } as L, img: '/assets/about/hist/2004-2008.webp', logo: false,
        pre: null as L | null,
        title: { vi: 'Những nhà máy lớn đầu tiên', en: 'The first large factories' } as L,
        body: { vi: 'Ghi dấu ấn bằng những nhà máy quy mô lớn đầu tiên cho nhà đầu tư trong và ngoài nước, tiêu biểu như Dầu Nhà Bè, Bia Zorok và Pacific Zipper.', en: 'Making our mark with the first large factories for domestic and foreign investors, such as Nha Be Oil, Zorok Brewery and Pacific Zipper.' } as L },
      { year: { vi: '2008–2012', en: '2008–2012' } as L, img: '/assets/about/hist/2008-2012.webp', logo: false,
        pre: null as L | null,
        title: { vi: 'Mở rộng sang showroom, siêu thị, TTTM', en: 'Into showrooms, supermarkets and malls' } as L,
        body: { vi: 'Mở rộng năng lực thi công kết cấu thép sang các công trình thương mại và bán lẻ lớn như Co.opmart Buôn Ma Thuột, showroom và Trường Hải.', en: 'Our steel construction extends to large commercial and retail buildings such as Co.opmart Buon Ma Thuot, showrooms and Truong Hai.' } as L },
      { year: { vi: '2012–2023', en: '2012–2023' } as L, img: '/assets/about/hist/2012-2023.webp', logo: false,
        pre: { vi: 'Chuyển sang Tổng thầu EPC', en: 'Becoming an EPC contractor' } as L | null,
        title: { vi: 'Khánh thành nhà máy tại KCN Việt Hương II', en: 'Our factory opens in Viet Huong II IP' } as L,
        body: { vi: 'Đầu tư nhà máy riêng tại KCN Việt Hương II để tự chủ hoàn toàn sản xuất và nâng cấp lên Tổng thầu EPC, đồng hành cùng các đối tác lớn.', en: 'Our own factory in Viet Huong II IP makes production fully ours and takes us to EPC contracting, alongside major partners.' } as L },
      { year: { vi: '2024–nay', en: '2024–now' } as L, img: '/assets/about/hist/logo-white.svg', logo: true,
        pre: null as L | null,
        title: { vi: 'Vượt mốc 250+ dự án\nvà hơn 100 khách hàng', en: 'Past 250 projects\nand over 100 clients' } as L,
        body: { vi: 'Tiếp tục khẳng định vị thế Tổng thầu EPC qua các công trình quy mô lớn như VinWonders, kho ngoại quan Camil và loạt dự án trải dài khắp Việt Nam.', en: 'Confirming our place as an EPC contractor with large projects such as VinWonders, the Camil bonded warehouse and many more across Vietnam.' } as L },
    ],
  },
  // capabilities as the three steps Viet Son owns (user): design in-house → fabrication in its own factory → erection
  // by its own crews; figures as before (real), each with the step it belongs to
  caps: {
    label: { vi: '[ Năng lực sở hữu ]', en: '[ Our capabilities ]' } as L,
    title: { vi: 'Ba bước.\nMột đội ngũ.\nKhông thầu phụ.', en: 'Three steps.\nOne team.\nNo subcontractors.' } as L,
    lead: { vi: 'và cả ba nằm trong tay cùng một đội ngũ.', en: 'and all three stay in the hands of one team.' } as L,
    // the process statement, centred over the steps (ironsidecomputers.com)
    statement: { vi: 'Mỗi bước gỡ một nỗi lo của bạn,', en: 'Each step removes one of your worries,' } as L,
    cta: { vi: 'Năng lực & Nhà máy', en: 'Capabilities & Factory' } as L,
    steps: [
      {
        img: '/assets/about/step-design.webp', // a frame of the home hero's 3D steel model (reads as the design model)
        title: { vi: 'Thiết kế nội bộ', en: 'In-house design' } as L,
        body: {
          vi: 'Kỹ sư Việt Sơn tự thiết kế và triển khai bản vẽ, bóc tách vật tư chính xác ngay từ đầu, để không phát sinh về sau.', en: 'Our engineers design and detail in-house, with exact quantities from the start, so nothing is added later.',
        } as L,
        tags: ['Tekla', 'BIM / Revit', 'SAP2000'],
        stats: [] as { count: number; acc: string; label: L }[],
      },
      {
        img: '/assets/about/step-fabrication.webp', // a frame of the intro video (welding)
        title: { vi: 'Gia công tại nhà máy riêng', en: 'Fabrication in our own factory' } as L,
        body: {
          vi: 'Cắt CNC, hàn tự động và kiểm định NDT tại nhà máy KCN Việt Hương II: mỗi cấu kiện đúng kỹ thuật trước khi rời xưởng.', en: 'CNC cutting, automatic welding and NDT testing at our Viet Huong II factory: every member is built to spec before it leaves.',
        } as L,
        tags: [] as string[],
        stats: [
          { count: 500, acc: '+', label: { vi: 'Tấn thép / tháng', en: 'Tonnes of steel / month' } as L },
          { count: 200000, acc: '+', label: { vi: 'm² nhà xưởng / năm', en: 'm² of factory floor / year' } as L },
        ],
      },
      {
        img: '/assets/about/step-erection.webp', // the home hero's frame under erection
        title: { vi: 'Lắp dựng bởi bàn tay Việt Sơn', en: 'Erected by Viet Son’s own hands' } as L,
        body: {
          vi: 'Kỹ sư và công nhân của chính Việt Sơn lắp dựng, kiểm soát HSE và tiến độ từng ngày, để bạn nhận bàn giao đúng hẹn.', en: 'Viet Son’s own engineers and crews erect, checking HSE and progress every day, so you take handover on time.',
        } as L,
        tags: [] as string[],
        stats: [
          { count: 250, acc: '+', label: { vi: 'Dự án', en: 'Projects' } as L },
          { count: yearsInBusiness, acc: '+', label: { vi: 'Năm hoạt động', en: 'Years in business' } as L },
          { count: 10, acc: '+', label: { vi: 'Năm EPC', en: 'Years of EPC' } as L },
        ],
      },
    ],
  },
  // the people behind the promise (user): a horizontal slider of key staff, portrait + role + one line of real
  // experience. TODO (from the office): names, portraits (3:4, put them in public/assets/about/team/) and the
  // [XX] figures; until then a placeholder figure
  team: {
    label: { vi: '[ Đội ngũ ]', en: '[ Our people ]' } as L,
    title: { vi: 'Đội ngũ phía sau\nlời hứa', en: 'The people behind\nthe promise' } as L,
    lead: { vi: 'Lời hứa chỉ đáng tin khi bạn biết ai giữ nó. Đây là những người đứng sau từng bản vẽ, từng mối hàn, từng mốc bàn giao.', en: 'A promise is only as good as the people keeping it: the names behind every drawing, every weld, every handover.' } as L,
    prev: { vi: 'Trước', en: 'Previous' } as L,
    next: { vi: 'Tiếp', en: 'Next' } as L,
    people: [
      { img: '', name: { vi: '[Họ tên]', en: '[Full name]' } as L, role: { vi: 'Tổng Giám đốc', en: 'Chief Executive Officer' } as L, line: { vi: '[XX] năm trong ngành kết cấu thép, đồng hành cùng Việt Sơn từ [năm].', en: '[XX] years in steel structures, with Viet Son since [year].' } as L },
      { img: '', name: { vi: '[Họ tên]', en: '[Full name]' } as L, role: { vi: 'Giám đốc Dự án', en: 'Project Director' } as L, line: { vi: 'Điều phối [XX]+ dự án EPC nhà xưởng cho nhà đầu tư trong và ngoài nước.', en: 'Has led [XX]+ EPC factory projects for domestic and foreign investors.' } as L },
      { img: '', name: { vi: '[Họ tên]', en: '[Full name]' } as L, role: { vi: 'Trưởng phòng Thiết kế / BIM', en: 'Head of Design / BIM' } as L, line: { vi: '[XX] năm thiết kế kết cấu thép trên Tekla, BIM/Revit, SAP2000.', en: '[XX] years designing steel structures in Tekla, BIM/Revit and SAP2000.' } as L },
      { img: '', name: { vi: '[Họ tên]', en: '[Full name]' } as L, role: { vi: 'Quản lý Nhà máy', en: 'Factory Manager' } as L, line: { vi: 'Vận hành nhà máy KCN Việt Hương II, [XX] năm gia công và kiểm định NDT.', en: 'Runs the Viet Huong II factory; [XX] years of fabrication and NDT testing.' } as L },
      { img: '', name: { vi: '[Họ tên]', en: '[Full name]' } as L, role: { vi: 'Chỉ huy trưởng', en: 'Site Manager' } as L, line: { vi: '[XX] năm chỉ huy lắp dựng, kiểm soát HSE và tiến độ ngoài công trường.', en: '[XX] years leading erection, HSE and schedules on site.' } as L },
    ],
  },
  trust: {
    label: { vi: '[ Chứng chỉ & Đối tác ]', en: '[ Certificates & Partners ]' } as L,
    title: { vi: 'Được kiểm chứng\nbởi chuẩn mực\nvà khách hàng', en: 'Proven by standards\nand by clients' } as L,
    lead: { vi: 'Ba chứng nhận cho cách chúng tôi làm việc, và những chủ đầu tư đã đồng hành cùng Việt Sơn.', en: 'Three certificates for how we work, and the owners who have built with Viet Son.' } as L,
    certs: [
      { img: '/assets/ui/iso-9001.svg', w: 60, h: 60, title: 'ISO 9001', body: { vi: 'Quản lý chất lượng', en: 'Quality management' } as L },
      { img: '/assets/ui/iso-45001.svg', w: 64, h: 64, title: 'ISO 45001', body: { vi: 'Quản lý an toàn & sức khỏe nghề nghiệp', en: 'Occupational health & safety' } as L },
      // TO CONFIRM with Viet Son (reviewer's suggestion in place of the Ministry of Industry & Trade website notice, a
      // web formality rather than a building credential): the construction capability certificate, its class and scope
      { img: '/assets/ui/cert-construction.svg', w: 60, h: 60, title: { vi: 'Năng lực xây dựng', en: 'Construction capability' } as L, body: { vi: 'Chứng chỉ năng lực hoạt động XD', en: 'Construction capability certificate' } as L },
    ],
    // three featured jobs (Figma 839:11552): two side by side, one full width; a title over the photo and a frosted
    // "see more" link (to the projects page until each project has its own). TODO: the first card's title reads
    // "Fashion Garments" in Figma over the VNPT photo: titled by its photo here
    partners: [
      { img: '/assets/projects/vnpt-idc-tan-thuan/thumb.webp', name: { vi: 'VNPT IDC Tân Thuận', en: 'VNPT IDC Tan Thuan' } as L },
      { img: '/assets/projects/fashion-garments/thumb.webp', name: { vi: 'Fashion Garments', en: 'Fashion Garments' } as L },
      { img: '/assets/projects/vinschool-vinhomes-grand-park/thumb.webp', name: { vi: 'Vinhomes Central Park,\nVincom, Vinschool,\nVinWonders.', en: 'Vinhomes Central Park,\nVincom, Vinschool,\nVinWonders.' } as L },
    ],
    more: { vi: 'Xem thêm', en: 'See more' } as L,
    clientsLabel: { vi: 'Tất cả khách hàng\ncủa chúng tôi', en: 'All our\nclients' } as L,
    clientsProjects: { vi: '250+ Dự án', en: '250+ Projects' } as L,
    clientsCount: { vi: '102 Khách hàng', en: '102 Clients' } as L,
  },
  cta: {
    title: { vi: 'Nhà xưởng tiếp theo của bạn.\nChúng tôi giữ lời.', en: 'Your next factory.\nWe keep our word.' } as L,
    lead: { vi: `Gửi bản vẽ hoặc ý tưởng để nhận báo giá, hoặc tải hồ sơ năng lực để xem chúng tôi đã làm gì trong ${yearsInBusiness} năm qua.`, en: `Send us drawings or an idea for a quote, or download our profile to see what we have built in ${yearsInBusiness} years.` } as L,
    profile: { vi: 'Tải E-Profile (PDF)', en: 'E-Profile (PDF)' } as L,
    quote: { vi: 'Nhận báo giá', en: 'Get a quote' } as L,
  },
};

/** the client logos of the home page (s2-about/clients), their size at 1920 in its 300 × 154 cell */
export const aboutClients = [
  { name: 'Vingroup', src: 'vingroup.svg', iw: 104, ih: 64 },
  { name: 'Sabeco', src: 'sabeco.svg', iw: 80, ih: 80 },
  { name: 'Thaco', src: 'thaco.svg', iw: 145, ih: 26 },
  { name: 'Co.opmart', src: 'coopmart.svg', iw: 117, ih: 51 },
  { name: 'Behn Meyer', src: 'behnmeyer.svg', iw: 156, ih: 41 },
  { name: 'GO!', src: 'go.svg', iw: 89, ih: 45 },
];
