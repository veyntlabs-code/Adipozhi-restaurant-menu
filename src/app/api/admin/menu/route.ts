import { NextRequest, NextResponse } from "next/server";
import { verifyRequestAuth } from "@/lib/auth";
import { readData, writeData } from "@/lib/localDb";
import { parseMenuPrice } from "@/lib/formatPrice";
import crypto from "crypto";

export async function GET(request: NextRequest) {
  const payload = await verifyRequestAuth(request);
  if (!payload) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const data = readData();
    const { searchParams } = new URL(request.url);
    const categoryId = searchParams.get("categoryId");
    const availability = searchParams.get("availability");
    const foodType = searchParams.get("foodType");

    const filtered = data.menuitems
      .filter((m) => m.restaurantId === payload.restaurantId)
      .filter((m) => (!categoryId || m.categoryId === categoryId))
      .filter((m) => (availability === "available" ? m.isAvailable : availability === "unavailable" ? !m.isAvailable : true))
      .filter((m) => (!foodType || m.foodType === foodType))
      .sort((a, b) => {
        if (a.displayOrder !== b.displayOrder) return a.displayOrder - b.displayOrder;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });

    const items = filtered.map((item) => {
      const cat = data.categories.find((c) => c._id === item.categoryId);
      return {
        ...item,
        categoryId: cat ? { _id: cat._id, name: cat.name } : item.categoryId,
      };
    });

    return NextResponse.json({ success: true, data: items });
  } catch (error) {
    console.error("Get menu items error:", error);
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const payload = await verifyRequestAuth(request);
  if (!payload) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { name, description, categoryId, price, image, foodType, isSpicy, isFeatured, isAvailable, displayOrder } = body;

    const parsedPrice = parseMenuPrice(price);
    if (!name || !categoryId || parsedPrice === null || !foodType) {
      return NextResponse.json({ success: false, error: "Missing or invalid required fields" }, { status: 400 });
    }

    if (typeof foodType !== 'string' || !foodType) {
      return NextResponse.json({ success: false, error: "Invalid food type" }, { status: 400 });
    }

    const data = readData();
    const newItem = {
      _id: crypto.randomBytes(12).toString("hex"),
      restaurantId: payload.restaurantId,
      categoryId,
      name: name.trim(),
      description: description?.trim(),
      price: parsedPrice,
      image,
      foodType: foodType as "VEG" | "NON_VEG" | "EGG",
      isSpicy: Boolean(isSpicy),
      isFeatured: Boolean(isFeatured),
      isAvailable: isAvailable !== false,
      displayOrder: Number(displayOrder) || 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    data.menuitems.push(newItem);
    writeData(data);

    return NextResponse.json({ success: true, data: newItem }, { status: 201 });
  } catch (error) {
    console.error("Create menu item error:", error);
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 });
  }
}
