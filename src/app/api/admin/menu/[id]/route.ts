import { NextRequest, NextResponse } from "next/server";
import { verifyRequestAuth } from "@/lib/auth";
import { readData, writeData } from "@/lib/localDb";
import { apiErrorResponse } from "@/lib/apiError";
import { parseMenuPrice } from "@/lib/formatPrice";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const payload = await verifyRequestAuth(request);
  if (!payload) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await params;
    const body = await request.json();

    const data = await readData();
    const itemIndex = data.menuitems.findIndex((m) => m._id === id && m.restaurantId === payload.restaurantId);
    
    if (itemIndex === -1) {
      return NextResponse.json({ success: false, error: "Item not found" }, { status: 404 });
    }

    const item = data.menuitems[itemIndex];
    const allowed = ["name", "description", "categoryId", "price", "image", "foodType", "isSpicy", "isFeatured", "isAvailable", "displayOrder"] as const;
    const itemRecord = item as unknown as Record<string, unknown>;

    for (const key of allowed) {
      if (key in body) {
        if (key === "price") {
          const parsedPrice = parseMenuPrice(body.price);
          if (parsedPrice === null) {
            return NextResponse.json({ success: false, error: "Invalid price" }, { status: 400 });
          }
          item.price = parsedPrice;
        } else {
          itemRecord[key] = body[key];
        }
      }
    }

    item.updatedAt = new Date().toISOString();
    await writeData(data);

    return NextResponse.json({ success: true, data: item });
  } catch (error) {
    return apiErrorResponse(error, "Update menu item error");
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const payload = await verifyRequestAuth(request);
  if (!payload) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await params;

    const data = await readData();
    const itemIndex = data.menuitems.findIndex((m) => m._id === id && m.restaurantId === payload.restaurantId);
    
    if (itemIndex === -1) {
      return NextResponse.json({ success: false, error: "Item not found" }, { status: 404 });
    }

    data.menuitems.splice(itemIndex, 1);
    await writeData(data);

    return NextResponse.json({ success: true, message: "Item deleted successfully" });
  } catch (error) {
    return apiErrorResponse(error, "Delete menu item error");
  }
}
