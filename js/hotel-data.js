
(() => {
    "use strict";

    // ==========================================
    // 1. PHOTO COLLECTION
    // ==========================================

    const photos = {
        hotel: "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1400",
        room: "https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=900",
        nature: "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=900",
        mountain: "https://images.unsplash.com/photo-1519681393784-d120267933ba?w=1200",
        resort: "https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=1200",
        lake: "https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=1200",
        forest: "https://images.unsplash.com/photo-1448375240586-882707db888b?w=1200",
        city: "https://images.unsplash.com/photo-1519501025264-65ba15a82390?w=1200",
        luxury: "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=1200",
        pool: "https://images.unsplash.com/photo-1575429198097-0414ec08e8cd?w=1200",
        coast: "https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=1200",

        // Исправленная ссылка на изображение
        cabin: "https://images.unsplash.com/photo-1445019980597-93fa8acb246c?w=1200",

        architecture: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1200",
        desert: "https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=1200",
        valley: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1200",
        countryside: "https://images.unsplash.com/photo-1445019980597-93fa8acb246c?w=1200",
        terrace: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=1200",
        river: "https://images.unsplash.com/photo-1437482078695-73f5ca6c96e2?w=1200",
        tropical: "https://images.unsplash.com/photo-1530789253388-582c481c54b0?w=1200",
        snow: "https://images.unsplash.com/photo-1517299321609-52687d1bc55a?w=1200",
        garden: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=1200",
        bedroom: "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=1200",
        sea: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1200",
        hills: "https://images.unsplash.com/photo-1464278533981-50106e6176b1?w=1200",
        modern: "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=1200"
    };


    // ==========================================
    // 2. MAIN HOTEL DATABASE
    // ==========================================

    const hotels = {

        mountain: {
            name: "Mountain View Hotel",
            city: "Алматы",
            region: "город Алматы",
            address: "Медеуский район",
            category: "ГОРНЫЙ ОТДЫХ",
            rating: "9.2",
            price: 45000,
            description: "Демонстрационный отель в Алматы с красивыми видами на горы и современными удобствами.",
            photos: [
                photos.mountain,
                photos.snow,
                photos.valley
            ],
            amenities: [
                "Wi-Fi",
                "Ресторан",
                "Бассейн",
                "Парковка",
                "Кондиционер",
                "Завтрак"
            ]
        },

        royal: {
            name: "Royal Garden Resort",
            city: "Алматы",
            region: "город Алматы",
            address: "Алматы",
            category: "ПРЕМИАЛЬНЫЙ ОТДЫХ",
            rating: "9.6",
            price: 65000,
            description: "Демонстрационный премиальный комплекс с просторными номерами и красивой территорией.",
            photos: [
                photos.resort,
                photos.luxury,
                photos.pool
            ],
            amenities: [
                "Wi-Fi",
                "Спа-центр",
                "Бассейн",
                "Ресторан",
                "Фитнес-зал",
                "Парковка"
            ]
        },

        lake: {
            name: "Lake House Burabay",
            city: "Бурабай",
            region: "Акмолинская область",
            address: "Озеро Боровое",
            category: "ОТДЫХ У ОЗЕРА",
            rating: "9.1",
            price: 38000,
            description: "Демонстрационный вариант проживания рядом с озером и природными достопримечательностями.",
            photos: [
                photos.lake,
                photos.room,
                photos.countryside
            ],
            amenities: [
                "Wi-Fi",
                "Вид на озеро",
                "Ресторан",
                "Парковка",
                "Терраса",
                "Завтрак"
            ]
        },

        forest: {
            name: "Forest Residence",
            city: "Бурабай",
            region: "Акмолинская область",
            address: "Боровской курорт",
            category: "ЗАГОРОДНЫЙ ОТДЫХ",
            rating: "9.4",
            price: 52000,
            description: "Демонстрационный загородный комплекс для семейного отдыха среди природы.",
            photos: [
                photos.forest,
                photos.cabin,
                photos.garden
            ],
            amenities: [
                "Wi-Fi",
                "Сауна",
                "Парковка",
                "Ресторан",
                "Зона отдыха",
                "Терраса"
            ]
        },

        capital: {
            name: "Capital City Hotel",
            city: "Астана",
            region: "город Астана",
            address: "Центр города",
            category: "ГОРОДСКОЙ ОТДЫХ",
            rating: "9.0",
            price: 42000,
            description: "Демонстрационный городской отель в столице Казахстана.",
            photos: [
                photos.city,
                photos.modern,
                photos.bedroom
            ],
            amenities: [
                "Wi-Fi",
                "Ресторан",
                "Фитнес-зал",
                "Парковка",
                "Кондиционер",
                "Завтрак"
            ]
        },

        palace: {
            name: "Grand Palace Astana",
            city: "Астана",
            region: "город Астана",
            address: "Деловой центр",
            category: "ЛЮКС",
            rating: "9.7",
            price: 78000,
            description: "Демонстрационный премиальный отель с элегантным интерьером и высоким уровнем комфорта.",
            photos: [
                photos.luxury,
                photos.terrace,
                photos.architecture
            ],
            amenities: [
                "Wi-Fi",
                "Спа-центр",
                "Бассейн",
                "Ресторан",
                "Фитнес-зал",
                "Парковка"
            ]
        }
    };


    // ==========================================
    // 3. DEMO DESTINATIONS
    // ==========================================

    const destinations = [
        ["Семей", "Абайская область", 32000],
        ["Курчатов", "Абайская область", 28000],
        ["Кокшетау", "Акмолинская область", 30000],
        ["Зеренда", "Акмолинская область", 35000],
        ["Актобе", "Актюбинская область", 33000],
        ["Конаев", "Алматинская область", 40000],
        ["Талгар", "Алматинская область", 36000],
        ["Есик", "Алматинская область", 34000],
        ["Чарын", "Алматинская область", 42000],
        ["Атырау", "Атырауская область", 39000],
        ["Усть-Каменогорск", "Восточно-Казахстанская область", 35000],
        ["Риддер", "Восточно-Казахстанская область", 33000],
        ["Тараз", "Жамбылская область", 30000],
        ["Талдыкорган", "Жетысуская область", 31000],
        ["Алаколь", "Жетысуская область", 45000],
        ["Уральск", "Западно-Казахстанская область", 32000],
        ["Караганда", "Карагандинская область", 35000],
        ["Балхаш", "Карагандинская область", 40000],
        ["Костанай", "Костанайская область", 32000],
        ["Кызылорда", "Кызылординская область", 30000],
        ["Актау", "Мангистауская область", 43000],
        ["Жанаозен", "Мангистауская область", 35000],
        ["Павлодар", "Павлодарская область", 32000],
        ["Баянаул", "Павлодарская область", 38000],
        ["Петропавловск", "Северо-Казахстанская область", 30000],
        ["Туркестан", "Туркестанская область", 36000],
        ["Сарыагаш", "Туркестанская область", 40000],
        ["Жезказган", "Улытауская область", 31000],
        ["Шымкент", "город Шымкент", 38000],
        ["Катон-Карагай", "Восточно-Казахстанская область", 48000],
        ["Кольсай", "Алматинская область", 45000],
        ["Каинды", "Алматинская область", 43000],
        ["Бозжыра", "Мангистауская область", 50000]
    ];


    // ==========================================
    // 4. UNIQUE PHOTO SETS FOR DESTINATIONS
    // ==========================================

    const destinationPhotos = [
        photos.city,
        photos.architecture,
        photos.snow,
        photos.forest,
        photos.valley,
        photos.coast,
        photos.hills,
        photos.countryside,
        photos.mountain,
        photos.river,
        photos.modern,
        photos.cabin,
        photos.garden,
        photos.terrace,
        photos.sea,
        photos.luxury,
        photos.desert,
        photos.lake,
        photos.hotel,
        photos.tropical,
        photos.pool,
        photos.room,
        photos.resort,
        photos.nature,
        photos.snow,
        photos.architecture,
        photos.garden,
        photos.city,
        photos.modern,
        photos.forest,
        photos.lake,
        photos.river,
        photos.desert
    ];


    // ==========================================
    // 5. GENERATE DEMO HOTELS
    // ==========================================

    destinations.forEach(([city, region, price], index) => {

        const id = "demo_" + (index + 1);

        const mainPhoto = destinationPhotos[index];

        const secondPhoto =
            destinationPhotos[(index + 7) % destinationPhotos.length];

        const thirdPhoto =
            destinationPhotos[(index + 13) % destinationPhotos.length];

        hotels[id] = {
            name: "Qonaq Stay — " + city,

            city: city,
            region: region,
            address: city + ", Казахстан",

            category: "ДЕМОНСТРАЦИОННОЕ ПРОЖИВАНИЕ",

            rating: (8.5 + (index % 14) / 10).toFixed(1),

            price: price,

            description:
                "Демонстрационный вариант проживания в направлении «" +
                city +
                "». Этот объект добавлен для показа возможностей каталога Qonaq. Данные, стоимость и удобства являются тестовыми.",

            photos: [
                mainPhoto,
                secondPhoto,
                thirdPhoto
            ],

            amenities: [
                "Wi-Fi",
                "Парковка",
                "Завтрак",
                "Кондиционер"
            ]
        };
    });


    // ==========================================
    // 6. VALIDATE HOTEL DATA
    // ==========================================

    Object.entries(hotels).forEach(([id, hotel]) => {

        if (!Array.isArray(hotel.photos)) {
            hotel.photos = [photos.hotel];
        }

        hotel.photos = hotel.photos.map(photo =>
            photo || photos.hotel
        );

        if (!hotel.photos.length) {
            hotel.photos = [photos.hotel];
        }

        if (!Array.isArray(hotel.amenities)) {
            hotel.amenities = [];
        }

        if (!Number.isFinite(Number(hotel.price))) {
            hotel.price = 30000;
        }

        console.log(
            `Qonaq hotel loaded: ${id}`,
            hotel.name
        );
    });


    // ==========================================
    // 7. EXPORT DATABASE
    // ==========================================

    window.QonaqHotels = hotels;

    console.log(
        `Qonaq database ready: ${Object.keys(hotels).length} hotels loaded.`
    );

})();
