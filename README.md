# Project Gallery System

A small gallery system for organizing projects, generating a root `index.html`, and optionally publishing it through GitHub Pages.

## What this repo is for

- Keep each project isolated in `projects/<project_name>/`
- Store project metadata in `.project_info/info.json`
- Generate one root `index.html` that lists all projects
- Preview locally with `gallery serve`
- Use GitHub Pages if you want automatic deployment

## Requirements

- Python 3.8+
- Git
- A modern web browser

## Activate the environment

Linux/macOS:

```bash
source .internal/bin/activate.sh
```

Windows PowerShell:

```powershell
. .internal\bin\activate.ps1
```

Windows CMD:

```cmd
.internal\bin\activate.cmd
```

## Main workflow

1. Create or update projects inside `projects/`.
2. Edit each project's `.project_info/info.json`.
3. Run `gallery update all` to validate the project data.
4. Run `gallery generate` or `gallery gen` to build the root `index.html`.
5. Open locally with `gallery serve` if you want a preview.
6. Commit the generated `index.html` after changes.

## Commands

The CLI colors status messages in an interactive terminal. Set `NO_COLOR=1` to disable colors. Redirected output stays plain.

Create a project:

```bash
gallery create my-project
```

Update metadata:

```bash
gallery update my-project
gallery update all
```

For a submodule project, `gallery update` validates metadata in place. Fix metadata in the project repository, publish the fix there, and then advance the gallery pin.

Generate the gallery only:

```bash
gallery generate
gallery gen
```

Serve locally:

```bash
gallery serve
```

Notes:

- `gallery generate` and `gallery gen` only build `index.html`.
- `gallery serve` generates the gallery first, then starts a local server.
- If port `8000` is busy, `gallery serve` automatically uses the next free port.

Other commands:

```bash
gallery remove old-project
gallery sync
gallery sync --force
gallery migrate my-project https://github.com/user/new-repo.git
gallery help
```

## Project submodules

A submodule lets the gallery publish a demo from a standalone project repository. The gallery pins a specific commit. Publishing a project update leaves that pin in place until you advance it from the gallery.

Prepare the standalone project's main branch with its entry page and `.project_info/info.json`. Set `entry` for a demo page such as `demos/index.html` and `editor_entry` if the gallery should also offer an Open Editor button. Push that commit to the project’s public repository before adding it to the gallery.

### Gallery commands

```bash
gallery submodule add my-demo https://github.com/user/my-demo.git --branch main
gallery submodule init all
gallery submodule update my-demo
```

- `add` checks out the project under `projects/<name>/`, stages its pin and `.gitmodules`, and regenerates `index.html`. The URL must be public HTTPS. Omit `--branch` to follow the remote's default branch when updating.
- `init [name|all]` checks out the pinned commits, including nested dependencies, and regenerates `index.html`. Use this after cloning or pulling the gallery, especially if it now contains a different pin.
- `update [name|all]` fetches and checks out the newer commit for each selected project, initializes any nested dependencies at their pinned commits, and regenerates `index.html`. It leaves the new project pins for you to review and stage. It stops if any selected initialized submodule has local changes.

`init` and `update` default to all registered gallery projects. Generate and serve can use what is already checked out. The submodule commands leave publishing to your usual Git workflow.

### Add a submodule manually

From the gallery repository root, after publishing the project’s metadata and entry page:

```bash
git submodule add -b main https://github.com/user/my-demo.git projects/my-demo
git submodule update --init --recursive -- projects/my-demo
gallery update my-demo
gallery generate
git add .gitmodules projects/my-demo index.html
git commit -m "Add My Demo to gallery"
git push
```

### Advance a project manually

Push the updated project commit to its own repository first. Then run these commands in the gallery repository root:

```bash
git submodule update --remote --checkout -- projects/my-demo
git -C projects/my-demo submodule update --init --recursive --checkout
gallery generate
git add projects/my-demo index.html
git commit -m "Update My Demo in gallery"
git push
```

If you only need the versions the gallery already pins, run `git submodule update --init --recursive --checkout` or clone with `git clone --recurse-submodules`. A detached HEAD inside a submodule is normal. Work on the standalone project checkout when editing its code or metadata.

## `gallery migrate`

Use `gallery migrate` when you want to move one existing project into a new standalone Git repository.

What it does:

- Copies the selected project from `projects/<name>/` into a temporary working folder.
- Removes the `.project_info/` directory because that data is specific to this gallery repo.
- Updates project HTML files so the old "Back to Gallery" link is removed.
- Initializes a new Git repository in the temporary copy.
- Creates an initial commit and adds the new remote URL.
- Offers to push the new repo immediately, or lets you keep the prepared copy for manual pushing later.

What it does not do:

- It does not modify the original project inside this gallery repository.
- It does not migrate the full gallery or any sibling projects.
- It does not keep gallery-specific metadata such as `.project_info/` in the target repo.

When to use it:

- Use it when a project should leave the gallery and become its own repo.
- Use it when you want to reuse the project files but not the gallery structure.
- Use it when the new repository should start clean with only the project content.

Example:

```bash
gallery migrate my-project https://github.com/user/new-repo.git
```

Typical flow:

1. Make sure the project exists in `projects/my-project/`.
2. Run `gallery migrate my-project <new-repo-url>`.
3. Review the temporary copy that the command prepares.
4. Choose whether to push immediately or push later yourself.

Notes:

- The command asks for GitHub credentials when it needs to push to a remote.
- If you answer `no`, the command leaves the prepared repo in the temporary folder for manual use.
- The original gallery project remains in place until you remove it separately.

## Repository structure

```text
.
├── .github/
│   └── workflows/
│       └── deploy.yml
├── .internal/
│   ├── bin/
│   │   ├── activate.sh
│   │   ├── activate.ps1
│   │   ├── activate.cmd
│   │   └── cli.py
│   ├── generative_galery/
│   │   └── generator.py
│   ├── requirements.txt
│   └── venv/
├── projects/
│   └── [project_name]/
│       ├── .project_info/
│       │   ├── info.json
│       │   └── images/
│       ├── index.html
│       ├── style.css
│       └── script.js
└── index.html
```

## Project metadata

Each project needs a `.project_info/info.json` file.

The optional `entry` and `editor_entry` fields are paths to HTML files inside the project folder. Leave `entry` unset to open the project's `index.html`. Set `editor_entry` to add an Open Editor action. A checked-out Git submodule can supply the same files and metadata. Commit and publish changes inside a submodule before updating its pinned commit in this repository. Public Pages submodules use HTTPS URLs.


Example:

```json
{
  "id": "unique-uuid",
  "title": "Project Title",
  "desciption_short": "Brief description",
  "description_long": "Detailed description",
  "icon_file_name": "icon.png",
  "images": ["screenshot1.png", "screenshot2.png"],
  "github_url": "https://github.com/user/repo",
  "tags": ["Tag1", "Tag2"],
  "date_created": "2021-11-15",
  "date_published": "2024-05-20",
  "version": "1.0.0"
}
```

Set the optional `date_created` for older projects. The gallery shows and sorts by that date when present, and otherwise uses `date_published`. For projects copied from older drives, the dates here come from the oldest surviving project-specific source files, excluding copied-folder dates, vendor files, and generated gallery assets.

Required fields should be kept valid, but the generator will fall back to defaults when some data is missing.

## Why this structure is useful

- Each project keeps its own assets and metadata in one place.
- The generated root `index.html` gives you a single entry point for the whole gallery.
- The gallery can be previewed locally without extra setup.
- The same generated output can be committed for GitHub Pages or used as a static site later.

## Using with GitHub

If you want GitHub to publish the gallery, commit the generated root `index.html` after you update projects and run `gallery generate` or `gallery gen`.

Typical flow:

```bash
gallery update all
gallery generate
git add index.html projects/
git commit -m "Update gallery"
git push
```

For branch-based GitHub Pages, commit the generated index and use public HTTPS submodules so Pages can fetch the pinned commits. The optional custom workflow is stored under `.github_disabled/workflows/deploy.yml`. It checks out submodules recursively if you enable it by moving it into `.github/workflows/`.

## GitHub credentials

`gallery sync` uses the CLI's HTTPS authentication when both `GITHUB_USERNAME` and `GITHUB_PASSWORD` are set. If either variable is missing, it prints a warning and runs `git push` using your existing Git configuration, such as SSH or a credential helper. `gallery sync --force` also supports that authentication fallback and creates its backup branch on `origin` before overwriting the remote branch.

For the CLI's HTTPS setup, copy `template.env` to `.env` in the repository root and set `GITHUB_USERNAME` to your GitHub username and `GITHUB_PASSWORD` to your access token. The CLI automatically loads `.env` for sync and migration.

## GitHub Pages setup

Open **Settings → Pages**. For the checked-in static site, select **Deploy from a branch** and choose the branch and root folder that contain `index.html`. If you enable the optional workflow, select **GitHub Actions** instead. GitHub Pages follows the committed submodule pins. [GitHub Pages submodule documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/using-submodules-with-github-pages)

## Gallery features

- Search by title or description
- Filter by tags
- Sort by name or date
- Switch between grid and list-style views
- Use themes for different display preferences
- Preview project images with automatic cycling

## Troubleshooting

If the gallery does not update correctly:

- Run `gallery update all` first.
- Check `.project_info/info.json` for invalid JSON or missing fields.
- Make sure image files exist in `.project_info/images/`.
- Regenerate the gallery with `gallery generate`.

If local preview fails:

- Use `gallery serve` again; it will pick another port if `8000` is already used.
- Check for terminal errors from Python or Git.

If you changed project data and use GitHub Pages:

- Regenerate `index.html`.
- Commit the new root `index.html`.
- Push the commit to the repository.

## License

This project gallery system is open source and available for use.
