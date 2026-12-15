# Images

Every photo is openly licensed (CC0, public domain, CC BY or CC BY-SA) and comes from Wikimedia Commons. Licence, author and source are in `content/images.json`, shown beside each photo by `components/Photo.tsx`, and listed on `/credits`.

Files are resized to at most 1600px wide and saved as WebP (quality 80, under 350 KB). Older Geograph copies on Commons are only 640px wide, so those photos are small.

| id | file | author | licence | source | notes |
|---|---|---|---|---|---|
| `scenes/hero` | `public/images/scenes/hero.webp` | No Swan So Fine | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Market_Place,_Melton_Mowbray,_January_2025.jpg) | Changed: cropped from the 4032x3024 original to x 0-4032, y 1300-3000 (about 2.37:1) to show the buildings and square, then resized to 1600x675. |
| `scenes/shop` | `public/images/scenes/shop.webp` | Innocenceisdeath | CC BY-SA 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Whole_Melton_Mowbray_pork_pie.png) | Whole Melton Mowbray pork pie (no open bakery counter photo without prominent branding). |
| `scenes/trail` | `public/images/scenes/trail.webp` | Kate Jewell | CC BY-SA 2.0 | [Commons](https://commons.wikimedia.org/wiki/File:Nottingham_Street,_Melton_Mowbray_-_geograph.org.uk_-_3430667.jpg) |  |
| `scenes/room` | `public/images/scenes/room.webp` | Northerner | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:Melton_Carnegie_Museum_-_cheese_shop.jpg) | Museum display of an old cheese shop. |
| `scenes/market` | `public/images/scenes/market.webp` | gary radford | CC BY-SA 2.0 | [Commons](https://commons.wikimedia.org/wiki/File:Melton_Cattle_Market_-_geograph.org.uk_-_395196.jpg) | Covered pens, livestock market. |
| `stops/swan-porch` | `public/images/stops/swan-porch.webp` | Kate Jewell | CC BY-SA 2.0 | [Commons](https://commons.wikimedia.org/wiki/File:Swan_Porch._Melton_Mowbray_-_geograph.org.uk_-_3430587.jpg) |  |
| `stops/pork-pie-shoppe` | `public/images/stops/pork-pie-shoppe.webp` | Stephen McKay | CC BY-SA 2.0 | [Commons](https://commons.wikimedia.org/wiki/File:Ye_Olde_Pork_Pie_Shoppe,_Melton_Mowbray_-_geograph.org.uk_-_1273813.jpg) | Shop front with its painted name; no better open photo found. |
| `stops/melton-market` | `public/images/stops/melton-market.webp` | Andrew Tatlow | CC BY-SA 2.0 | [Commons](https://commons.wikimedia.org/wiki/File:Melton_Mowbray_market_place_on_a_Thursday_afternoon_-_geograph.org.uk_-_6458649.jpg) |  |
| `stops/melton-cheeseboard` | `public/images/stops/melton-cheeseboard.webp` | Northerner | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:Melton_Carnegie_Museum_-_cheese_display.jpg) | Stand-in: museum cheese display, not the Cheeseboard shop (no open photo found). Shows a Stilton box label in the case. |
| `stops/carnegie-museum` | `public/images/stops/carnegie-museum.webp` | Dave Hitchborne | CC BY-SA 2.0 | [Commons](https://commons.wikimedia.org/wiki/File:Melton_Carnegie_Museum,_Melton_Mowbray_-_geograph.org.uk_-_3742236.jpg) |  |
| `stops/st-marys-church` | `public/images/stops/st-marys-church.webp` | Colin Park | CC BY-SA 2.0 | [Commons](https://commons.wikimedia.org/wiki/File:Melton_Mowbray_-_St_Mary's_Church_-_geograph.org.uk_-_6007168.jpg) |  |
| `foods/pork-pie` | `public/images/foods/pork-pie.webp` | Innocenceisdeath | CC BY-SA 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Melton_Mowbray_Pork_Pie.png) | Bow-sided pie by Dickinson & Morris, slice removed. |
| `foods/blue-stilton` | `public/images/foods/blue-stilton.webp` | Coyau | CC BY-SA 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Blue_Stilton_01.jpg) | Not taken in Melton. |
| `foods/melton-hunt-cake` | `public/images/foods/melton-hunt-cake.webp` | TheMightyGrog | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Traditional_English_Fruitcake.jpg) | Stand-in: a rich fruit cake. No open photo of Melton Hunt Cake found. |
| `foods/red-leicester` | `public/images/foods/red-leicester.webp` | Jon Sullivan | Public domain | [Commons](https://commons.wikimedia.org/wiki/File:Red_Leicester.jpg) | Not taken in Melton. |

## Licence duties
- CC BY-SA needs attribution (author, licence, link). The credit line under each photo and the `/credits` page do this.
- Our resized WebP copies are changed versions. They are shared under the same licence as the original (CC BY-SA, same version).
- CC0 and public domain photos need no credit, but we credit them anyway.

## Stand-ins and gaps
- `foods/melton-hunt-cake` is a rich fruit cake, not Melton Hunt Cake. The alt text says so.
- `stops/melton-cheeseboard` is a museum cheese display, not the shop. The alt text says so.
- `stops/pork-pie-shoppe` is a shop front with its name painted on it. No better open photo was found.
- Images are static files in the repo. Commons is not a service the app calls.
