# Budibase Templates

For native Project templates, use the [Project catalogue guide](#project-templates) below. The existing app template workflow remains available. The [`v2-archive` branch](https://github.com/Budibase/templates/tree/v2-archive) preserves this repository before the Project publisher was introduced.

## Adding a Template

To add a new template to this repository, you need to perform these steps:

First, export your app from the builder.

<img width="366" alt="Screenshot 2021-11-04 at 15 46 50" src="https://user-images.githubusercontent.com/11256663/140335367-1589369d-01b6-47ce-877e-193848258f2a.png">

Add a new folder under the `app` directory in the repo. Ensure that your folder name is all lowercase, and separated with dashes. For example:
`app/my-new-template`

<img width="1433" alt="Screenshot 2021-11-04 at 15 47 04" src="https://user-images.githubusercontent.com/11256663/140335420-3da25fa2-0e95-4caa-bd1e-83a5e9bf8a51.png">

Create a `definition.json`, which includes its name, icon etc. Here's an example `definition.json`:

```
{
  "name": "IT Ticketing System",
  "category": "IT",
  "description": "Keep on top of IT tickets and incoming requests for IT assistance.",
  "icon": "Help",
  "background": "#33AB84",
  "url": "https://budibase.com/business-apps/templates/open-source-ticketing-system/"
}
```

You then need to add your export file under `db/dump.txt`.
<img width="1436" alt="Screenshot 2021-11-04 at 15 47 56" src="https://user-images.githubusercontent.com/11256663/140335601-66beed19-ea92-48fe-9245-78252113b86b.png">

Merge to master, and it will automatically get picked up by BB

!<img width="737" alt="Screenshot 2021-11-04 at 15 48 07" src="https://user-images.githubusercontent.com/11256663/140335639-bcf88013-9bf2-4311-a8f0-af2e0d990f4e.png">

After merging, you create a destination URL for the template section of the website, simple append the name of your template to the end of:
https://budibase.app/builder?template=app/

For example:
https://budibase.app/builder?template=app/it-help-desk

## Project templates

Project templates use the existing repository and S3 bucket, with a separate versioned catalogue. They are native Project exports containing apps, tables, APIs, automations or agents. The legacy `manifest.json` and `templates/app/*` outputs are independent of this catalogue.

### Add a template

1. Export a Project from a Budibase release containing the template consumer and the permission-preserving Project export/import changes. Leave encryption off. Choose whether to include sample rows and attachments.
2. Create `templates/project/<lowercase-kebab-slug>/` and put the original export there as `project.tar.gz`. Preserve its bytes and native archive layout.
3. Add a `definition.json` using [the example](examples/project-template/definition.json). Start the description with the workflow and its main included assets so builders can see what they will install. Set `minBudibaseVersion` to the first released Budibase version that supports this template; the example's `4.0.0` must be checked against the actual release.
4. Optionally add `preview.png`, `preview.jpg`, `preview.jpeg` or `preview.webp` beside the definition and set `image` to that filename. An existing absolute HTTPS image URL also works. Omit `image` when no preview is ready.
5. Run `yarn test`, `yarn validate:projects` and `yarn build:projects` on the Node version in `.nvmrc`. Review the generated catalogue under `dist/project/`.

The directory determines the stable key, for example `project/service-desk`. The builder calculates archive size, SHA-256 and package format version; authors supply the display metadata, template version, owner and compatibility range. Set `requiredFeatures` to `[]`. Project templates have no additional feature requirements.

Use `x.y.z` template versions. Bump the version when changing the archive or a local preview, because published versioned files are immutable. Metadata-only changes produce a new catalogue release. To remove a template from discovery and prevent new imports, set its status to `withdrawn` and retain its source files. Deprecated entries require a `deprecation.message` and may include a `replacementKey`.

The archive must be an unencrypted native Project package from the permission-preserving exporter, with `containsPermissions: true` and `permissions.json`, at most 50 MiB compressed and 100 MiB expanded. The builder rejects legacy workspace/app exports, invalid manifests, unsafe archive paths, links and oversized packages. Publishing exposes the archive to public download, so use suitable sample data and verify the export's contents.

`yarn build:projects` creates the versioned catalogue and a local `publication.json` plan in `dist/project/`. It never contacts AWS.
