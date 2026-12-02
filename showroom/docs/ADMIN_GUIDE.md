# Managing the Kudanthai Furniture showroom

## Sign in

Open `/admin` on the website. Enter the email and password provided to you. On the local demonstration installation the setup script saves the sign-in details in the private file `.runtime/owner-access.txt`. Keep that file private. The deployed website needs its own owner account. Sign out from the account menu on shared devices.

The dashboard shows counts from the current database. Choose a collection in the sidebar to search its records. On a phone, open the navigation menu to find the same screens.

## Publish a change

Open a record, make changes and choose **Save Draft** while editing. The public page continues showing its previously published content. Use **Preview** on a page or product to open a private preview while signed in. Return to the editor, choose **Publish** and refresh the public page to check it. Exit the preview using the link at the top. Open **Versions** to inspect or restore an earlier revision. Publish a restored draft when it is ready.

## Add a product or collection

1. Open **Categories** and choose **Create New**. Give the collection a name and a lowercase web address, such as `dining-tables`. Select a parent for a subcategory.
2. Open **Products** and choose **Create New**. Enter the name, unique web address and description. Select every applicable category on the same record.
3. Add a main photograph and alternative text. Use **Photos** to add additional angles. Use real photographs that you have permission to publish.
4. Enter only confirmed specifications. Add dimensions with their units. Use the specifications list for finishes, colours and other attributes. Leave the price blank for price enquiries.
5. Choose **Custom sizes available** only after checking the product. Choose **Feature on homepage** to include it in featured furniture. Lower order numbers appear first.
6. Save a draft, preview and publish. To remove an item from public view, unpublish it. The record menu also offers deletion. Before removing a category, move its products and child categories to their new destinations.

## Change photographs

Open **Media**, choose **Create New** and select a JPEG, PNG, WebP or AVIF photograph under 4 MB. Describe what is visible in **Alternative text**. Choose the image in the product, page or gallery editor and publish that record. A selected photograph takes priority over the sample interior. Clear the sample selection and update its caption when adding genuine product photography. Before deleting a media file, replace its uses throughout published records and drafts.

In **Manufacturing**, each record is one process stage. Upload the corresponding workshop photograph, update the provisional description, write a caption and set its order. To add a sixth stage, create another record and publish it. Change the manufacturing page heading and hero photograph in **Pages → Manufacturing**.

In **Gallery**, each record controls a photograph, title, caption, group and order. Use a consistent group name across photographs to make a gallery filter. Unpublish photographs you wish to hide.

## Edit pages and homepage sections

Open **Pages** and select **Home**, **About Us**, **Manufacturing** or another page. Edit the heading and introduction. In **Sections**, expand a row to change its content, photographs, button text and destination. Use the row menu to duplicate or remove a section. Drag rows to reorder them. Switch off **Show this section** to hide it. Add a row and choose a supported section type to extend the page.

The **Hero** section controls the homepage headline, italic line, main photograph and mobile photograph. Additional items supply other interiors in the manual carousel. **Shop by room** uses selected categories. Featured furniture uses selected products or the featured flags on products. To change a page's search result title, summary or sharing image, edit its SEO fields.

Use **Product variations** to list confirmed options such as finishes or sizes. Each option can have its own photograph. Leave unpublished or unconfirmed options out of the record.

After selecting a product category, use **Subcategories (optional)** to classify it more precisely. For example, selecting **Sofas** offers **Wooden Sofa** and **Upholstered Sofa**. To add more options, create a category and set its **Parent** to the category it belongs under.

Use **Canonical path** to identify the primary page when two public addresses cover the same content. **Exclude from search engines** removes a record from the sitemap and adds an indexing instruction. If you change a public address, create a record in **Redirects** with the old and new paths. A redirect takes effect once the old path is free.

Create an informational page by choosing **Create New** in Pages. Give it a unique short address and add rich text or other sections. Add a navigation link after publishing the page.

## Business details, contact and appearance

Open **Business & website settings**. In **Contact & location**, edit the primary phone, WhatsApp number, full address, Tamil address, hours and map link. Include the country code on numbers. Paste the showroom's Google Maps HTTPS directions link. Publish and check the footer, mobile contact buttons, contact page and product enquiries.

In **Appearance**, upload the header logo, footer logo and favicon. Choose a supported accent colour and enable or disable decorative motion. In **Business**, change the names, motto, introduction or GSTIN. Enter the website origin only after verifying domain ownership.

Use **Navigation** to edit the main menu, footer and social links. Drag rows to reorder them. Each item has a label, visibility and destination. Use a path such as `/gallery`, a secure external link, or `@phone`, `@whatsapp`, `@maps` and `@enquiry` for dynamically resolved destinations. Keep Manufacturing visible at the top level.

## Customer enquiries

The contact, general, product, custom-size and bulk-order forms open a draft in WhatsApp using the number in Business & website settings. Customers send their message in WhatsApp, where the showroom team replies.

## People and recovery

Use a unique password of at least 12 characters. Five failed sign-in attempts temporarily lock an account. The deployment guide describes the owner provisioning and recovery command.

