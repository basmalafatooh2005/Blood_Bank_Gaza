const searchInventory = [

    {
        inventory_id: 1,
        institution_id: 11,
        bank_en: "Demo Blood Bank 1",
        bank_ar: "بنك الدم التجريبي 1",
        location: "Gaza",
        blood_group: "A+",
        blood_component: "Whole Blood",
        total_quantity: 30,
        reserved_quantity: 5,
        minimum_stock: 10
    },

    {
        inventory_id: 2,
        institution_id: 12,
        bank_en: "Demo Blood Bank 2",
        bank_ar: "بنك الدم التجريبي 2",
        location: "Khan Younis",
        blood_group: "A+",
        blood_component: "Red Blood Cells",
        total_quantity: 15,
        reserved_quantity: 3,
        minimum_stock: 10
    },

    {
        inventory_id: 3,
        institution_id: 11,
        bank_en: "Demo Blood Bank 1",
        bank_ar: "بنك الدم التجريبي 1",
        location: "Gaza",
        blood_group: "O+",
        blood_component: "Whole Blood",
        total_quantity: 40,
        reserved_quantity: 8,
        minimum_stock: 10
    },

    {
        inventory_id: 4,
        institution_id: 13,
        bank_en: "Demo Blood Bank 3",
        bank_ar: "بنك الدم التجريبي 3",
        location: "Deir Al-Balah",
        blood_group: "O-",
        blood_component: "Red Blood Cells",
        total_quantity: 8,
        reserved_quantity: 3,
        minimum_stock: 10
    },

    {
        inventory_id: 5,
        institution_id: 14,
        bank_en: "Demo Blood Bank 4",
        bank_ar: "بنك الدم التجريبي 4",
        location: "North Gaza",
        blood_group: "B+",
        blood_component: "Plasma",
        total_quantity: 25,
        reserved_quantity: 5,
        minimum_stock: 10
    },

    {
        inventory_id: 6,
        institution_id: 15,
        bank_en: "Demo Blood Bank 5",
        bank_ar: "بنك الدم التجريبي 5",
        location: "Rafah",
        blood_group: "AB-",
        blood_component: "Platelets",
        total_quantity: 4,
        reserved_quantity: 4,
        minimum_stock: 5
    },

    {
        inventory_id: 7,
        institution_id: 12,
        bank_en: "Demo Blood Bank 2",
        bank_ar: "بنك الدم التجريبي 2",
        location: "Khan Younis",
        blood_group: "B-",
        blood_component: "Whole Blood",
        total_quantity: 9,
        reserved_quantity: 2,
        minimum_stock: 10
    },

    {
        inventory_id: 8,
        institution_id: 13,
        bank_en: "Demo Blood Bank 3",
        bank_ar: "بنك الدم التجريبي 3",
        location: "Deir Al-Balah",
        blood_group: "AB+",
        blood_component: "Plasma",
        total_quantity: 20,
        reserved_quantity: 5,
        minimum_stock: 10
    },

    {
        inventory_id: 9,
        institution_id: 14,
        bank_en: "Demo Blood Bank 4",
        bank_ar: "بنك الدم التجريبي 4",
        location: "North Gaza",
        blood_group: "A-",
        blood_component: "Red Blood Cells",
        total_quantity: 15,
        reserved_quantity: 2,
        minimum_stock: 10
    }

];

function getLiveInventory() {
    try {
        const saved = sessionStorage.getItem("demoInventory");

        if (saved !== null) {
            const inventory = JSON.parse(saved);

            if (Array.isArray(inventory)) {
                return inventory;
            }
        }
    } catch (error) {
        console.warn("Inventory storage error:", error);
    }

    return searchInventory;
}

