# Stratus | Strapi Products Migration

The subproject `strapi-products` provides scripts that read an input CSV containing a list of products, product
namespaces, or entitlements exported from Airtable, and transforms the records into a structure that can be processed by
the system. [Strapi Import/Export][strapi-import-plugin].

**Import process**

The process of syncing data from the [Product Catalog][product-catalog] Airtable involves a few manual steps:

1. Select the table in Airtable to export (e.g., _Entitlements_, _Products_, etc.).
2. Click on Grid View -> Download CSV.
3. Save the downloaded CSV file in the `./data` folder. Supported filenames are: `entitlements.csv`, `products.csv`, and
   `product-namespaces.csv`.
4. Run the script to transform the data.
5. In Strapi, locate the relevant collection to import and click Import.

> Note: The exported data includes element IDs. When importing data multiple times, the process updates existing records
> instead
> of duplicating them with the imported dataset.

Although the plugin supports update, we advise to import data into clean collection to make sure data are in sync.

**Import order**

The `Product` references `Entitlements` and `Product-namespace`. Therefore, these collections must be imported first!
Firstly run the script for `entitlements.csv` and `product-namespaces.csv` and then copy the exported content
into `entitlements.ts` and `namespace.ts` files.

[//]: # 'Links'

[product-catalog]: https://airtable.com/appZK6bN5wwXysSvj/tbl5Uys56ZdiLCbc1/viwAucxiTt6jCnd1w?blocks=hide

[strapi-import-plugin]: https://market.strapi.io/plugins/strapi-plugin-import-export-entries


