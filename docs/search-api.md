# Product search API

Search the indexed OpenFoodFacts products by name, brand, category or barcode.

| Endpoint                          | Use it for            |
| --------------------------------- | --------------------- |
| `GET /api/products/search`        | One search term       |
| `POST /api/products/search/batch` | Several terms at once |

The local base URL is `http://localhost:3221`.

## Authentication

Both endpoints require a bearer token matching the server's `NITRO_TASK_TOKEN` environment variable. If that variable is not set, every request is rejected with `401`.

```
Authorization: Bearer <token>
```

## Single search

`GET /api/products/search?q=<query>`

| Parameter | Type    | Required | Description                                     |
| --------- | ------- | -------- | ----------------------------------------------- |
| `q`       | string  | yes      | Search term. Surrounding whitespace is ignored. |
| `limit`   | integer | no       | Maximum number of products, 1 to 20. Default: 3 |

```bash
curl -H "Authorization: Bearer $NITRO_TASK_TOKEN" \
  "http://localhost:3221/api/products/search?q=apple%20juice&limit=10"
```

### Response `200`

`products` holds up to `limit` [products](#product), best match first. Equally good matches are ordered by products sold in Germany, then by number of scans, then by how complete the entry is. It is an empty array if nothing matches.

```json
{
  "products": [
    {
      "code": "0000000000001",
      "product_name": "Apple Juice",
      "quantity": "1 l",
      "allergens_en": null,
      "traces_en": null,
      "brands_en": "Example Brand",
      "main_category_en": "Apple juices",
      "serving_size": "200 ml",
      "energy-kcal_100g": 45,
      "fat_100g": 0,
      "proteins_100g": 0.1,
      "carbohydrates_100g": 11,
      "serving_quantity": 200,
      "product_quantity": 1000,
      "sugars_100g": 10,
      "saturated-fat_100g": 0,
      "fiber_100g": 0.2,
      "salt_100g": 0,
      "image_small_url": "https://images.openfoodfacts.org/images/products/000/000/000/0001/front_en.1.200.jpg",
      "diet": "vegan",
      "unit": "ml"
    }
  ]
}
```

## Batch search

`POST /api/products/search/batch`

| Body field | Type     | Required | Description                                                   |
| ---------- | -------- | -------- | ------------------------------------------------------------- |
| `queries`  | string[] | yes      | Search terms. Each must be non-empty; the array may be empty. |

```bash
curl -X POST "http://localhost:3221/api/products/search/batch" \
  -H "Authorization: Bearer $NITRO_TASK_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{ "queries": ["apple", "banana"] }'
```

### Response `200`

One entry per query, in request order. `query` is the term exactly as sent, and `products` holds up to 3 [products](#product). `limit` is not supported here.

```json
{
  "results": [
    { "query": "apple", "products": [] },
    { "query": "banana", "products": [] }
  ]
}
```

If any one search fails, the whole request fails.

## Product

Every field is always present. Fields other than `code`, `product_name` and `diet` are `null` when OpenFoodFacts has no value.

| Field                | Type           | Description                                                         |
| -------------------- | -------------- | ------------------------------------------------------------------- |
| `code`               | string         | Barcode, the unique product ID                                      |
| `product_name`       | string         | Product name                                                        |
| `quantity`           | string \| null | Package size as text, e.g. `"500 g"`                                |
| `allergens_en`       | string \| null | Allergens                                                           |
| `traces_en`          | string \| null | Possible traces                                                     |
| `brands_en`          | string \| null | Readable brand names                                                |
| `main_category_en`   | string \| null | Main category                                                       |
| `serving_size`       | string \| null | Serving size as text, e.g. `"30 g"`                                 |
| `product_quantity`   | number \| null | Package size as a number, in g or ml                                |
| `unit`               | string \| null | `"g"` or `"ml"`, or `null` if unknown                               |
| `image_small_url`    | string \| null | Small product photo                                                 |
| `serving_quantity`   | number \| null | Serving size as a number                                            |
| `energy-kcal_100g`   | number \| null | Energy in kcal per 100 g/ml                                         |
| `fat_100g`           | number \| null | Fat in g per 100 g/ml                                               |
| `saturated-fat_100g` | number \| null | Saturated fat in g per 100 g/ml                                     |
| `sugars_100g`        | number \| null | Sugar in g per 100 g/ml                                             |
| `fiber_100g`         | number \| null | Fiber in g per 100 g/ml                                             |
| `salt_100g`          | number \| null | Salt in g per 100 g/ml                                              |
| `proteins_100g`      | number \| null | Protein in g per 100 g/ml                                           |
| `carbohydrates_100g` | number \| null | Carbohydrates in g per 100 g/ml                                     |
| `diet`               | string \| null | `"vegan"`, `"vegetarian"`, `"non-vegetarian"`, or `null` if unknown |

`energy-kcal_100g` and `saturated-fat_100g` contain a hyphen, so in JavaScript read them as e.g. `product['energy-kcal_100g']`.

## Errors

| Status | Cause                                                                                                                                  |
| ------ | -------------------------------------------------------------------------------------------------------------------------------------- |
| `400`  | `q` is missing, blank or given more than once; `limit` is not an integer from 1 to 20; `queries` is missing or invalid; malformed JSON |
| `401`  | Token is missing or wrong, or the server has no token configured                                                                       |
| `500`  | Search failed, e.g. Meilisearch is unreachable                                                                                         |

`400` and `401` responses explain the problem in `message`:

```json
{
  "error": true,
  "status": 400,
  "statusText": "Query parameter \"q\" is required",
  "message": "Query parameter \"q\" is required"
}
```

In production, `500` responses carry no message:

```json
{
  "error": true,
  "status": 500,
  "unhandled": true
}
```
