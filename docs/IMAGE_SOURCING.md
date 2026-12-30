# Image Sourcing & Attribution

All product, origin, brewing, and journal photography on this site is
sourced from [Wikimedia Commons](https://commons.wikimedia.org), under
Creative Commons licenses (CC BY, CC BY-SA) or CC0/public domain. No AI-
generated or placeholder imagery is used anywhere in the catalog or content.

## Why Wikimedia Commons, not Unsplash

The brief asked for "legitimate image sources and stable image URLs," with
Unsplash suggested as one option. In this environment, Unsplash's
unauthenticated hotlinking endpoint is retired and the main site returns
bot-challenge responses to automated fetches; getting real photos would
have required an Unsplash API key, which wasn't available. Wikimedia
Commons' public, keyless search API filled the same need — real,
properly licensed photography — without blocking on a credential.

## How the images were found and downloaded

1. `commons.wikimedia.org/w/api.php` (`action=query&list=search`) searched
   for each visual category the site needed (roasting, latte art, pour-over,
   French press, barista, coffee cherries/plant, packaging, cafés, etc.).
2. Results were hand-curated to drop irrelevant matches (old book scans,
   unrelated subjects that happened to match the search terms).
3. `action=query&prop=imageinfo` resolved each curated title to its real
   file URL, dimensions, license, and photographer credit.
4. Files were downloaded once and committed to `public/images/commons/`
   (self-hosted, not hotlinked) — both so the site has zero runtime
   dependency on Wikimedia's availability, and because Wikimedia's
   infrastructure rate-limits high-volume automated downloads; a
   production site should not hotlink its catalog images from there.

The scripts used are not committed (they were one-off tooling, not part of
the app), but the approach above is fully reproducible from the Commons API
docs if more images are needed later.

## Required attribution

`public/videos/pour.*` is cut from
[Pour Over](https://commons.wikimedia.org/wiki/File:Pour_Over.ogv) by Lev
Lazinskiy (CC BY-SA 4.0). It was shortened to 11 seconds, cropped and
colour-graded, and its music removed. The result is shared under the same licence.

`public/images/bean.webp`, the floating bean, is cut out of
[Coffee Beans Photographed in Macro](https://commons.wikimedia.org/wiki/File:Coffee_Beans_Photographed_in_Macro.jpg)
by Robert Knapp (CC BY-SA 3.0). The background and shadow were removed, and the
cutout is shared under the same licence.

CC BY and CC BY-SA require crediting the author. The full list below is
the attribution record for every image currently in `public/images/commons/`.
`lib/data/images.ts` holds the same details (`license`, `artist`, `source`),
and the `/credits` page is built from it. Each photo has one name and one true
description there, used everywhere it appears.

Each coffee shows photos from its own country where a suitable one exists.
Close-ups of identifiable people were left out: a free licence covers the photo,
not the person's agreement to advertise a shop. Photos were resized to at most
1600px, and `black-coffee` and `sumatra-gayo-cup` were cropped.

| File | Shows | Photographer | License | Source |
|---|---|---|---|---|
| `/images/commons/coffea-arabica-42zz.jpg` | Sunlight falling across coffee plant leaves | Photo by David J. Stang | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Coffea_arabica_42zz.jpg) |
| `/images/commons/coffee-beans-seeds-23404782504.jpg` | Close-up of dark roasted coffee beans | Pasi Mammela | CC BY-SA 2.0 | [Commons](https://commons.wikimedia.org/wiki/File:Coffee_Beans%28seeds%29_-_23404782504.jpg) |
| `/images/commons/coffee-beans-photographed-in-macro.jpg` | A single roasted coffee bean ringed by other beans on white | Photographer Robert Knapp www.modernartphotograph.com | CC BY-SA 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Coffee_Beans_Photographed_in_Macro.jpg) |
| `/images/commons/coffee-beans2.jpg` | Roasted coffee beans filling the frame | Popo le Chien | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Coffee_beans2.jpg) |
| `/images/commons/macro-close-up-look-of-roasted-coffee-beans.jpg` | Roasted coffee beans heaped in a metal scoop | Jameswasswa | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Macro_close_up_look_of_roasted_coffee_beans.jpg) |
| `/images/commons/starr-090519-7985-coffea-arabica-fruit-and-leaves-kula-maui-.jpg` | Coffee branches covered in ripening red cherries | Forest and Kim Starr | CC BY 3.0 us | [Commons](https://commons.wikimedia.org/wiki/File:Starr-090519-7985-Coffea_arabica-fruit_and_leaves-Kula-Maui_%2824862236381%29.jpg) |
| `/images/commons/starr-110209-0804-coffea-arabica-berries-and-leaves-resort-m.jpg` | A cluster of red and green coffee cherries on the branch | Forest and Kim Starr | CC BY 3.0 us | [Commons](https://commons.wikimedia.org/wiki/File:Starr-110209-0804-Coffea_arabica-berries_and_leaves-Resort_Management_Group_Nursery_Kihei-Maui_%2824981379541%29.jpg) |
| `/images/commons/last-stand-coffee-roaster-eugene-oregon.jpg` | A vintage drum coffee roaster standing in a coffee shop | Visitor7 | CC BY-SA 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Last_Stand_Coffee_Roaster_%28Eugene,_Oregon%29.jpg) |
| `/images/commons/french-press-coffee-making-11.jpg` | A French press holding ground coffee, ready for water | Infrogmation | CC BY-SA 2.0 | [Commons](https://commons.wikimedia.org/wiki/File:French_Press_coffee_making_11.jpg) |
| `/images/commons/barista-prepares-espresso-at-coffee-shop.jpg` | Hands tamping coffee into a portafilter | Shixart1985 | CC BY 2.0 | [Commons](https://commons.wikimedia.org/wiki/File:Barista_prepares_espresso_at_coffee_shop.jpg) |
| `/images/commons/hearts-in-latte-art-krak-w-poland-2023.jpg` | A cup of coffee topped with heart-shaped latte art | Kgbo | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Hearts_in_latte_art,_Kraków,_Poland,_2023.jpg) |
| `/images/commons/coffee-pour-over-setup.jpg` | A pour-over setup with a scale, a dripper and a gooseneck kettle | Cerebral726 | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Coffee_Pour_Over_Setup.jpg) |
| `/images/commons/hamilton-beach-home-coffee-maker.jpg` | A steel drip coffee maker on a kitchen counter | Infrogmation of New Orleans | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Hamilton_Beach_home_coffee_maker.jpg) |
| `/images/commons/ethiopia-cherries.jpg` | Hands lifting ripe coffee cherries from a sorting bed near Hawassa, Ethiopia | Niels Van Iperen | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Coffee_sorting_process,_near_Hawassa._Holding_up_beans.jpg) |
| `/images/commons/ethiopia-ceremony.jpg` | Coffee beans roasting over charcoal for a coffee ceremony in Addis Ababa, Ethiopia | ProtoplasmaKid | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Coffee_ceremony_of_Ethiopia_and_Eritrea_3.jpg) |
| `/images/commons/ethiopia-pan-roast.jpg` | Coffee beans roasting in a pan over glowing charcoal in Ethiopia | Rod Waddington from Kergunyah, Australia | CC BY-SA 2.0 | [Commons](https://commons.wikimedia.org/wiki/File:Coffee_Bean_Roasting,_Ethiopia_%2811815309196%29.jpg) |
| `/images/commons/colombia-dried-beans.jpg` | Hands scooping dried coffee beans from a sack on a farm in Cauca, Colombia | Neil Palmer (CIAT) | CC BY-SA 2.0 | [Commons](https://commons.wikimedia.org/wiki/File:NP_2DU_colombia_45_lo_%285244282683%29.jpg) |
| `/images/commons/colombia-huila-farm.jpg` | A coffee farmhouse below green hills in Pitalito, Huila, Colombia | Jhysus | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Finca_cafetera_en_Pitalito,_Huila,_Colombia.jpg) |
| `/images/commons/colombia-cherries.jpg` | Just-picked coffee cherries on a farm in Cauca, Colombia | Neil Palmer (CIAT) | CC BY-SA 2.0 | [Commons](https://commons.wikimedia.org/wiki/File:NP_2DU_colombia_38_lo_%285244277267%29.jpg) |
| `/images/commons/colombia-husked-beans.jpg` | A farmer's open hand holding freshly husked coffee beans in Cauca, Colombia | Neil Palmer (CIAT) | CC BY-SA 2.0 | [Commons](https://commons.wikimedia.org/wiki/File:NP_2DU_colombia_39_lo_%285244876054%29.jpg) |
| `/images/commons/colombia-shade-farm.jpg` | Coffee growing in the shade of tall trees on a farm in Colombia | U.S. Fish and Wildlife Service Northeast Region | CC BY 2.0 | [Commons](https://commons.wikimedia.org/wiki/File:Coffee_farm_in_Colombia.jpg) |
| `/images/commons/colombia-farm-rows.jpg` | Rows of young coffee plants on a hillside farm in Colombia | U. S. Fish and Wildlife Service - Northeast Region | Public domain | [Commons](https://commons.wikimedia.org/wiki/File:Reserve_coffee_farm_in_Colombia_%284604550720%29.jpg) |
| `/images/commons/kenya-plantation.jpg` | Coffee bushes growing in red soil in Kiambu County, Kenya | Lebu Ayiga | CC BY 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Coffee_plantation_near_Kawaida_Falls,_Cianda,_Kiambu_County_01.jpg) |
| `/images/commons/latte-fern.jpg` | A white cup of coffee topped with fern-shaped latte art | Antony Trivet | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:IMAGES-125.jpg) |
| `/images/commons/guatemala-cafe.jpg` | A macchiato on a woven cloth at a cafe in Antigua, Guatemala | mrgarin on Flickr | CC BY 2.0 | [Commons](https://commons.wikimedia.org/wiki/File:Macchiato_at_cafe_condesa.jpg) |
| `/images/commons/sumatra-gayo-cup.jpg` | A glass of black Gayo coffee from Sumatra beside scattered roasted beans | Adilarmaya | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Kopi_Hitam_King_Gayo_Arabika.jpg) |
| `/images/commons/sumatra-branches.jpg` | Coffee branches heavy with ripening cherries in Pagar Alam, South Sumatra | Susansumi | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Coffe_of_Pagalaram,_South_Sumatra,_Indonesia.jpg) |
| `/images/commons/sumatra-basket.jpg` | A woven basket of picked coffee cherries in Pagar Alam, South Sumatra | Susansumi | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:COFFEE_OF_PAGARALAM_SUMATERA_INDONESIA.jpg) |
| `/images/commons/rwanda-drying-racks.jpg` | Coffee drying on long raised racks in Maraba, Rwanda | Amakuru / SteveRwanda | CC BY-SA 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:MarabaCoffeeDryingRacks.jpg) |
| `/images/commons/rwanda-garden.jpg` | Young coffee plants in a school garden in Sovu, Rwanda | SuSanA Secretariat | CC BY 2.0 | [Commons](https://commons.wikimedia.org/wiki/File:Sovu_Primary_School_Garden_-_Jardin_de_l%27%C3%A9cole_primaire_de_Sovu_%284134025673%29.jpg) |
| `/images/commons/tarrazu-drying.jpg` | Red coffee cherries and pale beans drying in the sun in San Marcos de Tarrazú, Costa Rica | Tarrazu at en.wikipedia | Public domain | [Commons](https://commons.wikimedia.org/wiki/File:Coffee-cherries-green-coffee-tarrazu-costa-rica.jpg) |
| `/images/commons/tarrazu-farm.jpg` | Coffee farms covering the hills of San Marcos de Tarrazú, Costa Rica | Tarrazu at en.wikipedia | Public domain | [Commons](https://commons.wikimedia.org/wiki/File:Coffee-farm-san-marcos-tarrazu-costa-rica.jpg) |
| `/images/commons/tarrazu-drying-beds.jpg` | Raised coffee drying beds in evening light in Tarrazú, Costa Rica | Tarrazu at en.wikipedia | Public domain | [Commons](https://commons.wikimedia.org/wiki/File:Coffee-cherries-afternoon-in-san-marcos-tarrazu-costa-rica.jpg) |
| `/images/commons/brazil-sunset.jpg` | Rows of coffee at sunset in the Caparaó region of Brazil | Lucasknupp | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:P%C3%B4r_do_Sol_na_Cafeicultura.jpg) |
| `/images/commons/brazil-rows.jpg` | Coffee planted in long curving rows on a farm in Minas Gerais, Brazil | Knase | CC BY 3.0 de | [Commons](https://commons.wikimedia.org/wiki/File:Fazenda_Da_Lagoa.jpg) |
| `/images/commons/brazil-cherries.jpg` | Ripe red coffee cherries on the branch | Jonathan Wilkins | CC BY-SA 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Coffee_Berries.jpg) |
| `/images/commons/espresso-pour.jpg` | Espresso streaming from a machine into two white cups | Antony Trivet | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:IMAGES-115.jpg) |
| `/images/commons/espresso-crema.jpg` | An espresso with golden crema in a double-walled glass | Deerpeter | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Espresso_shot_close-up.jpg) |
| `/images/commons/espresso-cups.jpg` | Espresso pouring into a pair of cups under a machine | Antony Trivet | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:IMAGES-114.jpg) |
| `/images/commons/black-coffee.jpg` | A black cup of coffee on an outdoor cafe table | Karl Chor | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:Karl_chor_2015-03-13_%28Unsplash%29.jpg) |
| `/images/commons/coffee-from-above.jpg` | A cup of black coffee seen from above on a white table | Jubair1985 | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:Espresso_Coffee_01.jpg) |
| `/images/commons/decaf-sack.jpg` | A sack of green coffee decaffeinated by the Swiss Water Process | Jkafader | CC BY-SA 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Green_Decaffeinated_Brazilian_Coffee_Sack.JPG) |
| `/images/commons/moka-grounds.jpg` | Ground coffee heaped in the base of a moka pot | Irene Coco | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:IRENE_COCO_2016_%28Unsplash%29.jpg) |
