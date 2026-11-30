package com.streetlens.portfolio.content;

import static com.streetlens.portfolio.common.LocalizedText.of;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import com.streetlens.portfolio.common.LocalizedText;
import com.streetlens.portfolio.content.domain.BusinessCard;
import com.streetlens.portfolio.content.domain.EventProject;
import com.streetlens.portfolio.content.domain.Photo;
import com.streetlens.portfolio.content.domain.Photo.Orientation;
import com.streetlens.portfolio.content.domain.PhotoCategory;
import com.streetlens.portfolio.content.domain.PortfolioContent;
import com.streetlens.portfolio.content.domain.Profile;
import com.streetlens.portfolio.content.domain.Profile.SocialLink;
import com.streetlens.portfolio.content.domain.Profile.Stat;
import com.streetlens.portfolio.content.domain.ServiceOffering;
import com.streetlens.portfolio.content.domain.Testimonial;

/**
 * Built-in seed content, served until the first save from the admin dashboard creates
 * {@code data/content.json}. Image URLs point at picsum.photos placeholders.
 */
final class DefaultContent {

    private DefaultContent() {}

    private static String img(String seed, int w, int h) {
        return "https://picsum.photos/seed/" + seed + "/" + w + "/" + h + "?grayscale";
    }

    static PortfolioContent create() {
        List<PhotoCategory> categories = List.of(
                new PhotoCategory("street", of("Street", "Đường phố")),
                new PhotoCategory("portrait", of("Portrait", "Chân dung")),
                new PhotoCategory("night", of("Night", "Đêm")),
                new PhotoCategory("event", of("Event", "Sự kiện")));

        Profile profile = new Profile(
                "Quốc Bảo",
                of("Street Photographer & Event Media Freelancer", "Nhiếp ảnh gia đường phố & Freelancer truyền thông sự kiện"),
                of("Chasing light through the alleys of Saigon.", "Đuổi theo ánh sáng qua những con hẻm Sài Gòn."),
                of("I have spent eight years walking the streets of Saigon, Hanoi and Hoi An with a 35mm lens, "
                                + "looking for the quiet second between two crowds. Before committing to street photography full-time, "
                                + "I freelanced across media and event production — running press days, coordinating launch events, "
                                + "and building the visual story for brands. That background taught me timing, people and pressure; "
                                + "the street taught me patience.",
                        "Tám năm qua, tôi rong ruổi khắp phố phường Sài Gòn, Hà Nội và Hội An với ống kính 35mm, "
                                + "tìm kiếm khoảnh khắc lặng giữa hai dòng người. Trước khi dành trọn thời gian cho nhiếp ảnh đường phố, "
                                + "tôi làm freelancer trong lĩnh vực truyền thông và tổ chức sự kiện — điều phối họp báo, sự kiện ra mắt "
                                + "và xây dựng câu chuyện hình ảnh cho thương hiệu. Công việc ấy dạy tôi về thời điểm, con người và áp lực; "
                                + "còn đường phố dạy tôi sự kiên nhẫn."),
                of("Ho Chi Minh City, Vietnam", "TP. Hồ Chí Minh, Việt Nam"),
                img("khoa-avatar", 600, 750),
                img("saigon-hero-alley", 1920, 1280),
                "hello@vquocbao.photo",
                "+84 900 000 000",
                List.of(
                        new SocialLink("Instagram", "https://instagram.com/"),
                        new SocialLink("Behance", "https://behance.net/"),
                        new SocialLink("LinkedIn", "https://linkedin.com/")),
                List.of(
                        new Stat(8, "+", of("Years on the street", "Năm chụp đường phố")),
                        new Stat(120, "+", of("Events produced", "Sự kiện đã tổ chức")),
                        new Stat(45, "", of("Brand clients", "Khách hàng thương hiệu")),
                        new Stat(6, "", of("Exhibitions", "Triển lãm"))));

        List<Photo> photos = List.of(
                new Photo("p01", img("street-rain-01", 800, 1100), "street",
                        of("Monsoon Crossing", "Băng qua mưa"), of("District 1, Saigon", "Quận 1, Sài Gòn"), 2024, "Leica Q2", Orientation.PORTRAIT),
                new Photo("p02", img("street-market-02", 1200, 800), "street",
                        of("Morning Market", "Chợ sớm"), of("Ben Thanh, Saigon", "Bến Thành, Sài Gòn"), 2023, "Fujifilm X100V", Orientation.LANDSCAPE),
                new Photo("p03", img("portrait-old-man-03", 800, 1000), "portrait",
                        of("The Watchmaker", "Người thợ đồng hồ"), of("Old Quarter, Hanoi", "Phố cổ, Hà Nội"), 2022, "Leica M10", Orientation.PORTRAIT),
                new Photo("p04", img("night-neon-04", 1200, 800), "night",
                        of("Neon Noodles", "Mì đêm neon"), of("Chinatown, Saigon", "Chợ Lớn, Sài Gòn"), 2024, "Sony A7C", Orientation.LANDSCAPE),
                new Photo("p05", img("street-shadow-05", 900, 900), "street",
                        of("Long Shadows", "Bóng dài"), of("Hoi An", "Hội An"), 2021, "Fujifilm X100V", Orientation.SQUARE),
                new Photo("p06", img("event-stage-06", 1200, 800), "event",
                        of("Before the Curtain", "Trước giờ mở màn"), of("Gem Center, Saigon", "Gem Center, Sài Gòn"), 2023, "Sony A7 IV", Orientation.LANDSCAPE),
                new Photo("p07", img("night-scooter-07", 800, 1100), "night",
                        of("Midnight Rider", "Kẻ lữ hành nửa đêm"), of("District 4, Saigon", "Quận 4, Sài Gòn"), 2024, "Leica Q2", Orientation.PORTRAIT),
                new Photo("p08", img("portrait-vendor-08", 800, 1000), "portrait",
                        of("Flower Vendor", "Cô bán hoa"), of("Hang Ma, Hanoi", "Hàng Mã, Hà Nội"), 2022, "Leica M10", Orientation.PORTRAIT),
                new Photo("p09", img("street-window-09", 1200, 800), "street",
                        of("Window Stories", "Chuyện bên khung cửa"), of("Da Lat", "Đà Lạt"), 2023, "Ricoh GR III", Orientation.LANDSCAPE),
                new Photo("p10", img("event-press-10", 900, 900), "event",
                        of("Press Wall", "Bức tường báo chí"), of("Rex Hotel, Saigon", "Khách sạn Rex, Sài Gòn"), 2021, "Sony A7 IV", Orientation.SQUARE),
                new Photo("p11", img("night-rain-11", 800, 1100), "night",
                        of("Wet Asphalt", "Mặt đường ướt"), of("Bui Vien, Saigon", "Bùi Viện, Sài Gòn"), 2024, "Ricoh GR III", Orientation.PORTRAIT),
                new Photo("p12", img("street-kids-12", 1200, 800), "street",
                        of("Alley Football", "Bóng đá trong hẻm"), of("Binh Thanh, Saigon", "Bình Thạnh, Sài Gòn"), 2022, "Fujifilm X100V", Orientation.LANDSCAPE));

        List<EventProject> events = List.of(
                new EventProject("e01", "2023",
                        of("Saigon Design Week — Opening Night", "Saigon Design Week — Đêm khai mạc"),
                        of("Saigon Design Collective", "Saigon Design Collective"),
                        of("Media coordinator & lead photographer", "Điều phối truyền thông & nhiếp ảnh chính"),
                        of("Coordinated 30+ press outlets and a 6-person photo/video crew for a 1,500-guest opening night.",
                                "Điều phối hơn 30 đơn vị báo chí và đội ngũ 6 người chụp/quay cho đêm khai mạc 1.500 khách."),
                        List.of(of("Press kit & media accreditation", "Bộ tài liệu báo chí & cấp thẻ tác nghiệp"),
                                of("Same-night photo delivery to press", "Trả ảnh cho báo chí ngay trong đêm"),
                                of("Social highlight reel: 400K views", "Video highlight mạng xã hội: 400K lượt xem")),
                        img("event-design-week", 1200, 800)),
                new EventProject("e02", "2022",
                        of("Product Launch — Urban Sneaker Line", "Ra mắt sản phẩm — Dòng giày Urban"),
                        of("Sportswear brand (NDA)", "Thương hiệu thời trang thể thao (NDA)"),
                        of("Event producer (freelance)", "Nhà sản xuất sự kiện (freelance)"),
                        of("Produced a street-culture launch inside a converted warehouse: run-of-show, vendors, KOL schedule and live content.",
                                "Sản xuất sự kiện ra mắt mang chất văn hoá đường phố trong một nhà kho cải tạo: kịch bản, nhà cung cấp, lịch KOL và nội dung trực tiếp."),
                        List.of(of("12 KOLs and 2 live performances", "12 KOL và 2 tiết mục biểu diễn trực tiếp"),
                                of("Run-of-show for a 4-hour programme", "Kịch bản chi tiết cho chương trình 4 giờ"),
                                of("Delivered 8% under budget", "Tiết kiệm 8% ngân sách so với kế hoạch")),
                        img("event-sneaker-launch", 1200, 800)),
                new EventProject("e03", "2021",
                        of("Press Conference — Mekong Film Festival", "Họp báo — Liên hoan phim Mekong"),
                        of("Mekong Film Foundation", "Quỹ Điện ảnh Mekong"),
                        of("PR & press-day manager", "Quản lý PR & họp báo"),
                        of("Ran the press day end to end: invitations, seating plan, interview slots and the official photo set.",
                                "Phụ trách trọn vẹn buổi họp báo: thư mời, sơ đồ chỗ ngồi, lịch phỏng vấn và bộ ảnh chính thức."),
                        List.of(of("80 journalists hosted", "Đón tiếp 80 phóng viên"),
                                of("45 interview slots scheduled", "Sắp xếp 45 lượt phỏng vấn"),
                                of("Coverage in 60+ publications", "Được đưa tin trên hơn 60 đầu báo")),
                        img("event-film-press", 1200, 800)),
                new EventProject("e04", "2020",
                        of("Community Photo Walk Series", "Chuỗi Photo Walk cộng đồng"),
                        of("Self-initiated", "Dự án cá nhân"),
                        of("Organiser & mentor", "Người tổ chức & hướng dẫn"),
                        of("Monthly photo walks for young photographers, ending in a pop-up print exhibition.",
                                "Các buổi photo walk hằng tháng cho nhiếp ảnh gia trẻ, kết thúc bằng một triển lãm ảnh in pop-up."),
                        List.of(of("12 walks, 300+ participants", "12 buổi, hơn 300 người tham gia"),
                                of("Partnered with 3 local cafés", "Hợp tác cùng 3 quán cà phê địa phương"),
                                of("Pop-up exhibition of 50 prints", "Triển lãm pop-up với 50 bản in")),
                        img("event-photo-walk", 1200, 800)));

        List<ServiceOffering> services = List.of(
                new ServiceOffering("s01", "camera",
                        of("Street & Editorial", "Ảnh đường phố & Editorial"),
                        of("Documentary-style series for magazines, travel brands and books.",
                                "Bộ ảnh phong cách tư liệu cho tạp chí, thương hiệu du lịch và sách ảnh.")),
                new ServiceOffering("s02", "calendar",
                        of("Event Coverage", "Chụp ảnh sự kiện"),
                        of("Launches, conferences and festivals — with same-day selects for press.",
                                "Sự kiện ra mắt, hội nghị, lễ hội — kèm ảnh chọn lọc trong ngày cho báo chí.")),
                new ServiceOffering("s03", "megaphone",
                        of("Media & Event Production", "Sản xuất truyền thông & sự kiện"),
                        of("Run-of-show, vendor and press coordination drawn from years of freelance event work.",
                                "Kịch bản, điều phối nhà cung cấp và báo chí từ nhiều năm làm sự kiện tự do.")),
                new ServiceOffering("s04", "users",
                        of("Workshops & Photo Walks", "Workshop & Photo Walk"),
                        of("Small-group sessions on seeing, timing and approaching strangers.",
                                "Các buổi học nhóm nhỏ về cách quan sát, canh thời điểm và tiếp cận người lạ.")));

        List<Testimonial> testimonials = List.of(
                new Testimonial("Ngọc Anh",
                        of("Marketing Lead, Saigon Design Collective", "Trưởng nhóm Marketing, Saigon Design Collective"),
                        of("Khoa kept the press calm, the schedule tight and still came back with the best photos of the night.",
                                "Khoa giữ cho báo chí bình tĩnh, lịch trình chặt chẽ mà vẫn mang về những bức ảnh đẹp nhất đêm đó.")),
                new Testimonial("David Lee",
                        of("Photo Editor, Travel Magazine", "Biên tập ảnh, Tạp chí Du lịch"),
                        of("His street work has a patience you rarely see — every frame feels like it was waited for.",
                                "Ảnh đường phố của anh ấy có sự kiên nhẫn hiếm thấy — khung hình nào cũng như đã được chờ đợi.")));

        BusinessCard card = new BusinessCard(
                profile.name(),
                profile.role(),
                null,
                profile.phone(),
                profile.email(),
                null,
                profile.location(),
                null,
                null,
                null,
                BusinessCard.DEFAULT_OVERLAY);

        return new PortfolioContent(profile, categories, photos, events, services, testimonials, card, headings());
    }

    /** Built-in landing headings; also the fallback for any heading a saved document leaves out. */
    static Map<String, Map<String, LocalizedText>> headings() {
        Map<String, Map<String, LocalizedText>> h = new LinkedHashMap<>();
        h.put("nav", ordered(
                "about", of("About", "Giới thiệu"),
                "work", of("Work", "Tác phẩm"),
                "journey", of("Journey", "Hành trình"),
                "services", of("Services", "Dịch vụ"),
                "contact", of("Contact", "Liên hệ")));
        h.put("hero", ordered(
                "eyebrow", of("Street photography · Saigon", "Nhiếp ảnh đường phố · Sài Gòn"),
                "line1", of("Stories", "Câu chuyện"),
                "line2", of("between", "giữa những"),
                "line3", of("crowds", "dòng người")));
        h.put("about", ordered(
                "eyebrow", of("01 — About", "01 — Giới thiệu"),
                "title", of("Eyes trained by the street,", "Đôi mắt rèn từ đường phố,"),
                "titleAccent", of("timing trained by events.", "nhịp độ rèn từ sự kiện.")));
        h.put("gallery", ordered(
                "eyebrow", of("02 — Selected work", "02 — Tác phẩm chọn lọc"),
                "title", of("Frames from the street", "Khung hình đường phố")));
        h.put("journey", ordered(
                "eyebrow", of("03 — Freelance journey", "03 — Hành trình freelance"),
                "title", of("Media & event work", "Truyền thông & sự kiện"),
                "subtitle", of("Before the street became my full-time beat, I built events and media campaigns as a freelancer.",
                        "Trước khi đường phố trở thành công việc toàn thời gian, tôi là freelancer tổ chức sự kiện và chiến dịch truyền thông.")));
        h.put("services", ordered(
                "eyebrow", of("04 — Services", "04 — Dịch vụ"),
                "title", of("How we can work together", "Chúng ta có thể hợp tác thế nào")));
        h.put("testimonials", ordered("eyebrow", of("Kind words", "Lời nhận xét")));
        h.put("contact", ordered(
                "eyebrow", of("05 — Contact", "05 — Liên hệ"),
                "title", of("Let's make", "Cùng tạo nên"),
                "titleAccent", of("something real.", "điều chân thật.")));
        return h;
    }

    /** key, value, key, value… → insertion-ordered map (keeps the stored JSON readable). */
    private static Map<String, LocalizedText> ordered(Object... pairs) {
        Map<String, LocalizedText> m = new LinkedHashMap<>();
        for (int i = 0; i < pairs.length; i += 2) {
            m.put((String) pairs[i], (LocalizedText) pairs[i + 1]);
        }
        return m;
    }
}
