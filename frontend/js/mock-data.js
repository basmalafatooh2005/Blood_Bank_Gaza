// ======================================
// Blood Bank - Temporary Mock Data
// ======================================

// Blood Inventory

const mockInventory = [
    {
        inventory_id: 1,
        institution_id: 2,
        blood_group: "A+",
        blood_component: "Red Blood Cells",
        total_quantity: 75,
        reserved_quantity: 10,
        minimum_stock: 15
    },
    {
        inventory_id: 2,
        institution_id: 2,
        blood_group: "A-",
        blood_component: "Red Blood Cells",
        total_quantity: 15,
        reserved_quantity: 3,
        minimum_stock: 10
    },
    {
        inventory_id: 3,
        institution_id: 2,
        blood_group: "B+",
        blood_component: "Red Blood Cells",
        total_quantity: 53,
        reserved_quantity: 5,
        minimum_stock: 15
    },
    {
        inventory_id: 4,
        institution_id: 2,
        blood_group: "B-",
        blood_component: "Red Blood Cells",
        total_quantity: 10,
        reserved_quantity: 2,
        minimum_stock: 10
    },
    {
        inventory_id: 5,
        institution_id: 2,
        blood_group: "AB+",
        blood_component: "Red Blood Cells",
        total_quantity: 25,
        reserved_quantity: 5,
        minimum_stock: 10
    },
    {
        inventory_id: 6,
        institution_id: 2,
        blood_group: "AB-",
        blood_component: "Red Blood Cells",
        total_quantity: 5,
        reserved_quantity: 1,
        minimum_stock: 8
    },
    {
        inventory_id: 7,
        institution_id: 2,
        blood_group: "O+",
        blood_component: "Red Blood Cells",
        total_quantity: 95,
        reserved_quantity: 10,
        minimum_stock: 20
    },
    {
        inventory_id: 8,
        institution_id: 2,
        blood_group: "O-",
        blood_component: "Red Blood Cells",
        total_quantity: 8,
        reserved_quantity: 2,
        minimum_stock: 10
    }
];

// Blood Requests

const mockRequests = [
    {
        request_id: 101,
        hospital_id: 1,
        blood_bank_id: 2,
        requested_by: 1,
        inventory_id: 7,
        requested_quantity: 5,
        priority: "Urgent",
        status: "Pending",
        created_at: "2026-12-24T10:00:00"
    },
    {
        request_id: 102,
        hospital_id: 1,
        blood_bank_id: 2,
        requested_by: 1,
        inventory_id: 2,
        requested_quantity: 3,
        priority: "Normal",
        status: "Accepted",
        created_at: "2026-12-24T09:30:00"
    },
    {
        request_id: 103,
        hospital_id: 1,
        blood_bank_id: 2,
        requested_by: 1,
        inventory_id: 3,
        requested_quantity: 4,
        priority: "Normal",
        status: "Completed",
        created_at: "2026-12-24T09:00:00"
    },
    {
        request_id: 104,
        hospital_id: 1,
        blood_bank_id: 2,
        requested_by: 1,
        inventory_id: 8,
        requested_quantity: 2,
        priority: "Critical",
        status: "Accepted",
        created_at: "2026-12-24T08:30:00"
    },
    {
        request_id: 105,
        hospital_id: 1,
        blood_bank_id: 2,
        requested_by: 1,
        inventory_id: 6,
        requested_quantity: 2,
        priority: "Normal",
        status: "Rejected",
        created_at: "2026-12-24T08:00:00"
    },
    {
        request_id: 106,
        hospital_id: 1,
        blood_bank_id: 2,
        requested_by: 1,
        inventory_id: 1,
        requested_quantity: 4,
        priority: "Normal",
        status: "Cancelled",
        created_at: "2026-12-24T07:30:00"
    }
];