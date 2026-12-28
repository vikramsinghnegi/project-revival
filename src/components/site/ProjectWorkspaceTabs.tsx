import { useState, type ReactNode } from "react";
import {
  ArrowUpRight,
  Car,
  Check,
  Download,
  Droplets,
  Dumbbell,
  Home,
  MapPin,
  Shield,
  Trees,
  Waves,
  Zap,
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { safeImage, safeLink, type Cms, type GalleryItem, type ProjectExtra } from "@/lib/cms";
import {
  httpsLink,
  specGroups,
  tabLabel,
  valueText,
  visibleRows,
  webAsset,
  workspaceOf,
  workspacePercent,
  type ProjectTab,
  type WorkspaceRow,
} from "@/lib/project-workspace";
import { MasonryGallery } from "./MasonryGallery";
import { ProgressiveImage } from "./ProgressiveImage";
import { btn } from "./styles";

const icons = { Check, Home, Trees, Waves, Car, Shield, MapPin, Zap, Droplets, Dumbbell };

function Description({ text }: { text?: string | undefined }) {
  return valueText(text) ? <p className="aarvana-villa-description">{text}</p> : null;
}
function DetailsGrid({ items }: { items: { label: string; value: string }[] }) {
  return (
    <dl className="aarvana-villa-details">
      {items
        .filter((i) => valueText(i.value))
        .map((item, i) => (
          <div key={item.label + ":" + i}>
            <dt>{item.label}</dt>
            <dd>{item.value}</dd>
          </div>
        ))}
    </dl>
  );
}
function Visual({ src, title }: { src?: string | undefined; title: string }) {
  const url = safeImage(src);
  return url ? (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="aarvana-villa-visual"
      aria-label={"Open full image: " + title}
    >
      <ProgressiveImage
        src={url}
        alt={title}
        loading="lazy"
        className="w-full h-full object-contain"
      />
    </a>
  ) : null;
}
function MasterPlan({
  image,
  description,
  rows,
}: {
  image: string;
  description?: string;
  rows: WorkspaceRow[];
}) {
  const [selected, setSelected] = useState<string | null>(null);
  const active = rows.find((r) => r.id === selected);
  return (
    <div className="aarvana-villa-master">
      <Description text={description} />
      {image && (
        <div className="aarvana-villa-map-wrap">
          <div className="aarvana-villa-map-image">
            <img src={image} alt="Project master plan" loading="lazy" />
            {rows.map((r, i) => {
              const x = workspacePercent(r.fields["x"]),
                y = workspacePercent(r.fields["y"]);
              return x === null || y === null ? null : (
                <button
                  key={r.id}
                  type="button"
                  className="aarvana-villa-pin"
                  aria-label={r.fields["title"]}
                  aria-pressed={active?.id === r.id}
                  style={{ left: x + "%", top: y + "%" }}
                  onClick={() => setSelected(r.id)}
                >
                  {i + 1}
                </button>
              );
            })}
          </div>
          <a
            href={image}
            target="_blank"
            rel="noopener noreferrer"
            className="aarvana-villa-text-link"
          >
            Open full master plan <ArrowUpRight size={15} />
          </a>
        </div>
      )}
      {rows.length > 0 && (
        <div className="aarvana-villa-marker-list" role="group" aria-label="Villa identifications">
          {rows.map((r, i) => (
            <button
              type="button"
              key={r.id}
              aria-pressed={active?.id === r.id}
              onClick={() => setSelected(r.id)}
            >
              {i + 1}. {r.fields["title"]}
            </button>
          ))}
        </div>
      )}
      {active && (
        <div className="aarvana-villa-card" aria-live="polite">
          <h3>{active.fields["title"]}</h3>
          <Description text={active.fields["description"]} />
        </div>
      )}
    </div>
  );
}
export function ProjectWorkspaceTabs({
  slug,
  extra,
  gallery,
  brand,
}: {
  slug: string;
  extra: ProjectExtra;
  gallery: GalleryItem[];
  brand: Cms["brand"];
}) {
  const w = workspaceOf(extra.workspace),
    v = w.values;
  const [selected, setSelected] = useState<ProjectTab | null>(null);
  const sections: Partial<Record<ProjectTab, ReactNode>> = {};
  const overview = [
    { label: "Property type", value: v["propertyType"] ?? "" },
    { label: "Total villas", value: v["totalVillas"] ?? "" },
  ].filter((x) => valueText(x.value));
  if (overview.length || valueText(v["overviewText"]))
    sections.overview = (
      <>
        <Description text={v["overviewText"]} />
        <DetailsGrid items={overview} />
      </>
    );
  const custom = visibleRows(w, "customSpecs");
  const specificationGroups = specGroups
    .map(([label, fields]) => ({
      label,
      items: fields
        .map(([key, name]) => ({ label: name, value: valueText(w.specs[key]) }))
        .filter((x) => x.value),
    }))
    .filter((g) => g.items.length);
  if (specificationGroups.length || custom.length)
    sections.specifications = (
      <div className="aarvana-villa-spec-groups">
        {specificationGroups.map((group) => (
          <div key={group.label}>
            <h3>{group.label}</h3>
            <DetailsGrid items={group.items} />
          </div>
        ))}
        {custom.length > 0 && (
          <div>
            <h3>Additional specifications</h3>
            <DetailsGrid
              items={custom.map((r) => ({
                label: r.fields["title"] ?? "",
                value: r.fields["value"] ?? "",
              }))}
            />
          </div>
        )}
      </div>
    );
  const plans = visibleRows(w, "floorPlans");
  if (plans.length)
    sections.floorPlans = (
      <div className="aarvana-villa-cards">
        {plans.map((r) => (
          <article className="aarvana-villa-card" key={r.id}>
            <Visual src={r.fields["image"]} title={r.fields["title"] ?? "Floor plan"} />
            <div>
              <h3>{r.fields["title"]}</h3>
              {valueText(r.fields["area"]) && (
                <p className="aarvana-villa-meta">{r.fields["area"]}</p>
              )}
              <Description text={r.fields["description"]} />
              <a
                className="aarvana-villa-text-link"
                href={safeImage(r.fields["image"])}
                target="_blank"
                rel="noopener noreferrer"
              >
                View full plan <ArrowUpRight size={15} />
              </a>
            </div>
          </article>
        ))}
      </div>
    );
  const amenities = visibleRows(w, "amenities");
  if (amenities.length)
    sections.amenities = (
      <div className="aarvana-villa-cards">
        {amenities.map((r) => {
          const Icon = Object.hasOwn(icons, r.fields["icon"] ?? "")
            ? icons[r.fields["icon"] as keyof typeof icons]
            : Check;
          return (
            <article className="aarvana-villa-card" key={r.id}>
              <Visual src={r.fields["image"]} title={r.fields["title"] ?? "Amenity"} />
              <div>
                <Icon size={23} className="text-gold-ink" aria-hidden="true" />
                <h3>{r.fields["title"]}</h3>
                <Description text={r.fields["description"]} />
              </div>
            </article>
          );
        })}
      </div>
    );
  const planImage = safeImage(v["masterImage"]),
    markers = visibleRows(w, "masterPlan");
  if (planImage || markers.length)
    sections.masterPlan = (
      <MasterPlan
        key={slug}
        image={planImage}
        description={v["masterDescription"] ?? ""}
        rows={markers}
      />
    );
  const availability = visibleRows(w, "availability");
  if (availability.length)
    sections.availability = (
      <div className="aarvana-villa-cards">
        {availability.map((r) => (
          <article className="aarvana-villa-card" key={r.id}>
            <div>
              <p className="aarvana-villa-badge">{r.fields["status"]}</p>
              <h3>{r.fields["title"]}</h3>
              <DetailsGrid
                items={[
                  { label: "Configuration", value: r.fields["configuration"] ?? "" },
                  { label: "Area", value: r.fields["area"] ?? "" },
                  { label: "Pricing", value: r.fields["price"] ?? "" },
                ]}
              />
              <Description text={r.fields["description"]} />
            </div>
          </article>
        ))}
      </div>
    );
  const newGallery: GalleryItem[] = visibleRows(w, "gallery").map((r) => ({
    id: "workspace-" + r.id,
    title: r.fields["title"] ?? "",
    alt: r.fields["alt"] || r.fields["title"] || "Project image",
    src: safeImage(r.fields["image"]),
    srcSm: safeImage(r.fields["image"]),
    theme: r.fields["description"] ?? "",
    visible: true,
    project: slug,
  }));
  const images = [...gallery, ...newGallery];
  if (images.length)
    sections.gallery = <MasonryGallery images={images} disclosureSettings={brand} />;
  const video = webAsset(extra.video),
    tour = httpsLink(v["tourUrl"]);
  if (video || tour)
    sections.virtualTour = (
      <div className="aarvana-villa-inline">
        <Description text={v["tourDescription"]} />
        {video && (
          <video
            src={video}
            controls
            preload="metadata"
            playsInline
            className="aarvana-villa-video"
          />
        )}
        {tour && (
          <a href={tour} target="_blank" rel="noopener noreferrer" className={btn.primary}>
            Open 360° virtual tour <ArrowUpRight size={16} />
          </a>
        )}
      </div>
    );
  const map = safeLink(extra.map ?? ""),
    landmarks = visibleRows(w, "location");
  if (map || landmarks.length || valueText(v["locationDescription"]))
    sections.location = (
      <div className="aarvana-villa-inline">
        <Description text={v["locationDescription"]} />
        {map && (
          <a className={btn.outline} href={map} target="_blank" rel="noopener noreferrer">
            <MapPin size={16} /> View project location
          </a>
        )}
        <div className="aarvana-villa-cards">
          {landmarks.map((r) => (
            <article className="aarvana-villa-card" key={r.id}>
              <div>
                <h3>{r.fields["title"]}</h3>
                {valueText(r.fields["distance"]) && (
                  <p className="aarvana-villa-meta">{r.fields["distance"]}</p>
                )}
                <Description text={r.fields["description"]} />
              </div>
            </article>
          ))}
        </div>
      </div>
    );
  const updates = visibleRows(w, "progress");
  if (updates.length)
    sections.progress = (
      <div className="aarvana-villa-cards">
        {updates.map((r) => {
          const percent = workspacePercent(r.fields["percent"]);
          return (
            <article className="aarvana-villa-card" key={r.id}>
              <Visual src={r.fields["image"]} title={r.fields["title"] ?? "Site update"} />
              <div>
                <time className="aarvana-villa-meta" dateTime={r.fields["date"]}>
                  {r.fields["date"]}
                </time>
                <h3>{r.fields["title"]}</h3>
                {percent !== null && (
                  <>
                    <p className="aarvana-villa-meta">Reported progress: {percent}%</p>
                    <progress
                      max={100}
                      value={percent}
                      aria-label="Reported construction progress"
                    />
                  </>
                )}
                <Description text={r.fields["description"]} />
              </div>
            </article>
          );
        })}
      </div>
    );
  const brochure = webAsset(extra.brochure);
  if (brochure)
    sections.brochure = (
      <div className="aarvana-villa-inline">
        <Description text={v["brochureDescription"]} />
        <a href={brochure} target="_blank" rel="noopener noreferrer" className={btn.primary}>
          <Download size={16} /> View / download brochure
        </a>
      </div>
    );
  const faqs = visibleRows(w, "faqs");
  if (faqs.length)
    sections.faqs = (
      <div className="aarvana-villa-faqs">
        {faqs.map((r) => (
          <details key={r.id}>
            <summary>{r.fields["title"]}</summary>
            <Description text={r.fields["description"]} />
          </details>
        ))}
      </div>
    );
  const tabs = w.order.filter((key) => !w.hidden.includes(key) && !!sections[key]);
  const logo = safeImage(extra.logo);
  if (!tabs.length && !logo) return null;
  const current = selected && tabs.includes(selected) ? selected : tabs[0];
  return (
    <section id="project-details" className="aarvana-villa-workspace-section">
      <div className="container-site">
        <div className="aarvana-villa-heading">
          <div>
            <p className="eyebrow text-gold-ink">Explore the project</p>
            <h2>Project details</h2>
          </div>
          {logo && <img src={logo} alt="Project logo" loading="lazy" />}
        </div>
        {current && (
          <Tabs value={current} onValueChange={(key) => setSelected(key as ProjectTab)}>
            <TabsList className="aarvana-villa-tablist" aria-label="Project details categories">
              {tabs.map((key) => (
                <TabsTrigger className="aarvana-villa-tab" key={key} value={key}>
                  {tabLabel(key)}
                </TabsTrigger>
              ))}
            </TabsList>
            {tabs.map((key) => (
              <TabsContent className="aarvana-villa-tabpanel" key={key} value={key}>
                <h3 className="aarvana-villa-panel-heading">{tabLabel(key)}</h3>
                {sections[key]}
              </TabsContent>
            ))}
          </Tabs>
        )}
        {valueText(extra.disclaimer) && <p className="aarvana-villa-notice">{extra.disclaimer}</p>}
      </div>
    </section>
  );
}
