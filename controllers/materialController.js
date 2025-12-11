//create material
export const createMaterial = async (req, res) => {
  try {
    const { name, unit } = req.body;
    const tenant = req.tenant;
    const tenantDB = req.db;

    if (!name || !unit) {
      return res.status(400).json({ error: "name and unit are required" });
    }

    // free plan mein material restrict krna
    if (tenant.plan === "FREE") {
      const materialCount = await tenantDB.material.count();
      if (materialCount >= 5) {
        return res.status(403).json({
          error: "FREE plan allows a maximum of 5 materials"
        });
      }
    }

    const material = await tenantDB.material.create({
      data: { name, unit }
    });

    res.status(201).json({
      message: "Material created successfully",
      material
    });
  } catch (err) {
    console.error("Error creating material:", err);
    res.status(500).json({ error: "Failed to create material" });
  }
};

// get all materials
export const getMaterials = async (req, res) => {
  try {
    const tenantDB = req.db;
    const materials = await tenantDB.material.findMany({
      orderBy: { name: "asc" }
    });

    res.status(200).json({ materials });
  } catch (err) {
    console.error("Error listing materials:", err);
    res.status(500).json({ error: "Failed to fetch materials" });
  }
};

//create transaction
export const createTransaction = async (req, res) => {
  try {
    const materialId = req.params.id;
    const { type, quantity } = req.body;

    if (!["IN", "OUT"].includes(type)) {
      return res.status(400).json({ error: "Invalid type. Use IN or OUT" });
    }

    if (!quantity || quantity <= 0) {
      return res.status(400).json({ error: "Quantity must be a positive number" });
    }

    // fetch material
    const material = await req.db.material.findUnique({
      where: { id: materialId }
    });

    if (!material) {
      return res.status(404).json({ error: "Material not found" });
    }

    let newStock = material.current_stock;

    // update stock based on type
    if (type === "IN") {
      newStock += quantity;
    } else {
      // OUT
      if (quantity > material.current_stock) {
        return res.status(400).json({ error: "Insufficient stock" });
      }
      newStock -= quantity;
    }

    // run both queries inside a transaction (atomic)
    const result = await req.db.$transaction([
      req.db.transaction.create({
        data: {
          quantity: type === "OUT" ? -quantity : quantity,
          materialId
        }
      }),
      req.db.material.update({
        where: { id: materialId },
        data: { current_stock: newStock }
      })
    ]);

    res.status(200).json({
      message: "Transaction successful",
      transaction: result[0],
      updatedMaterial: result[1]
    });

  } catch (error) {
    console.error("Error creating transaction:", error);
    res.status(500).json({ error: "Failed to create transaction" });
  }
};

//get material with transaction
export const getMaterialById = async (req, res) => {
  try {
    const { id } = req.params;
    const tenantDB = req.db;

    const material = await tenantDB.material.findUnique({
      where: { id },
      include: {
        transactions: {
          orderBy: { created_at: "desc" }
        }
      }
    });

    if (!material) {
      return res.status(404).json({ error: "Material not found" });
    }

    res.status(200).json({ material });
  } catch (err) {
    console.error("Error fetching material:", err);
    res.status(500).json({ error: "Failed to fetch material details" });
  }
};
