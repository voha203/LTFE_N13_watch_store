import type { Product } from "../types/Product";
import { API_URL } from "../utils/api";

export async function getProducts(
    url = `${API_URL}/products`
): Promise<Product[]> {
    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Không tải được danh sách sản phẩm (HTTP " + response.status + ").");
    }

    return response.json();
}