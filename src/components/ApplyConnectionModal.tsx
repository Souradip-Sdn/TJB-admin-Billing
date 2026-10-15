import { useState, useMemo } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Phone, Filter } from "lucide-react"

const LOCATION_DATA: Record<string, {
  subDivisions: Record<string, {
    ulbs: Record<string, {
      zones: Record<string, { wards: string[] }>
    }>
  }>
}> = {
  "West Tripura": {
    subDivisions: {
      "Sadar": {
        ulbs: {
          "Agartala Municipal Corporation": {
            zones: {
              "DWS Sub Division - I (College Tilla - Central Zone)": {
                wards: ["14","15","16","17","18","19","20","21","22","23","24","25","31","32","34","35","36"],
              },
              "DWS Sub Division - II (Milan Sangha - South Zone)": {
                wards: ["50","33","37","38","39","40","41","44","45","46","47","48","49"],
              },
              "DWS Sub Division - III (Kunjaban - North Zone)": {
                wards: ["1","10","11","12","13","2","3","4","5","6","7","8"],
              },
              "DWS Sub Division - IV (Jogendranagar - East Zone)": {
                wards: ["51","26","27","28","29","30","42","43","9"],
              },
            },
          },
        },
      },
    },
  },
}

interface ApplyConnectionModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  mobileNumber?: string
}

export default function ApplyConnectionModal({ open, onOpenChange, mobileNumber = "1234567890" }: ApplyConnectionModalProps) {
  const [appType, setAppType] = useState<string>("")

  // Domestic location state
  const [domDistrict, setDomDistrict] = useState("")
  const [domSubDivision, setDomSubDivision] = useState("")
  const [domUlb, setDomUlb] = useState("")
  const [domZone, setDomZone] = useState("")
  const [domWardNo, setDomWardNo] = useState("")

  // Commercial office location state
  const [comDistrict, setComDistrict] = useState("")
  const [comSubDivision, setComSubDivision] = useState("")
  const [comUlb, setComUlb] = useState("")
  const [comZone, setComZone] = useState("")
  const [comWardNo, setComWardNo] = useState("")

  // Industrial state
  const [indCompanyName, setIndCompanyName] = useState("")
  const [indRegistrationNo, setIndRegistrationNo] = useState("")
  const [indCompanyIdNo, setIndCompanyIdNo] = useState("")
  const [indTradeLicenceNo, setIndTradeLicenceNo] = useState("")
  const [indEmail, setIndEmail] = useState("")
  // Industrial office location
  const [indOfficeName, setIndOfficeName] = useState("")
  const [indOfficeDistrict, setIndOfficeDistrict] = useState("")
  const [indOfficeSubDivision, setIndOfficeSubDivision] = useState("")
  const [indOfficeUlb, setIndOfficeUlb] = useState("")
  const [indOfficeZone, setIndOfficeZone] = useState("")
  const [indOfficeWardNo, setIndOfficeWardNo] = useState("")
  const [indOfficeHoldingNo, setIndOfficeHoldingNo] = useState("")
  const [indOfficeHouseNo, setIndOfficeHouseNo] = useState("")
  const [indOfficeHalPlotNo, setIndOfficeHalPlotNo] = useState("")
  const [indOfficeSabekPlotNo, setIndOfficeSabekPlotNo] = useState("")
  const [indOfficeArea, setIndOfficeArea] = useState("")
  const [indOfficePincode, setIndOfficePincode] = useState("")
  const [indBuildUpArea, setIndBuildUpArea] = useState("")
  const [indPropertyType, setIndPropertyType] = useState("")
  // Industrial plot location
  const [indPlotDistrict, setIndPlotDistrict] = useState("")
  const [indPlotSubDivision, setIndPlotSubDivision] = useState("")
  const [indPlotRevenueCircle, setIndPlotRevenueCircle] = useState("")
  const [indPlotTehsil, setIndPlotTehsil] = useState("")
  const [indPlotMouja, setIndPlotMouja] = useState("")
  const [indPlotNo, setIndPlotNo] = useState("")
  const [indPlotOwnerName, setIndPlotOwnerName] = useState("")
  const [indPlotOwnerGuardianName, setIndPlotOwnerGuardianName] = useState("")

  const indAppId = "IND0000001"

  const districtOptions = useMemo(() => Object.keys(LOCATION_DATA), [])

  const getSubDivOptions = (d: string) => d ? Object.keys(LOCATION_DATA[d]?.subDivisions ?? {}) : []
  const getUlbOptions = (d: string, sd: string) => d && sd ? Object.keys(LOCATION_DATA[d]?.subDivisions[sd]?.ulbs ?? {}) : []
  const getZoneOptions = (d: string, sd: string, u: string) => d && sd && u ? Object.keys(LOCATION_DATA[d]?.subDivisions[sd]?.ulbs[u]?.zones ?? {}) : []
  const getWardOptions = (d: string, sd: string, u: string, z: string) => d && sd && u && z ? (LOCATION_DATA[d]?.subDivisions[sd]?.ulbs[u]?.zones[z]?.wards ?? []) : []

  const domSubDivOptions = useMemo(() => getSubDivOptions(domDistrict), [domDistrict])
  const domUlbOptions = useMemo(() => getUlbOptions(domDistrict, domSubDivision), [domDistrict, domSubDivision])
  const domZoneOptions = useMemo(() => getZoneOptions(domDistrict, domSubDivision, domUlb), [domDistrict, domSubDivision, domUlb])
  const domWardOptions = useMemo(() => getWardOptions(domDistrict, domSubDivision, domUlb, domZone), [domDistrict, domSubDivision, domUlb, domZone])

  const selectDomDistrict = (v: string) => { setDomDistrict(v); setDomSubDivision(""); setDomUlb(""); setDomZone(""); setDomWardNo("") }
  const selectDomSubDivision = (v: string) => { setDomSubDivision(v); setDomUlb(""); setDomZone(""); setDomWardNo("") }
  const selectDomUlb = (v: string) => { setDomUlb(v); setDomZone(""); setDomWardNo("") }
  const selectDomZone = (v: string) => { setDomZone(v); setDomWardNo("") }

  const comSubDivOptions = useMemo(() => getSubDivOptions(comDistrict), [comDistrict])
  const comUlbOptions = useMemo(() => getUlbOptions(comDistrict, comSubDivision), [comDistrict, comSubDivision])
  const comZoneOptions = useMemo(() => getZoneOptions(comDistrict, comSubDivision, comUlb), [comDistrict, comSubDivision, comUlb])
  const comWardOptions = useMemo(() => getWardOptions(comDistrict, comSubDivision, comUlb, comZone), [comDistrict, comSubDivision, comUlb, comZone])

  const selectComDistrict = (v: string) => { setComDistrict(v); setComSubDivision(""); setComUlb(""); setComZone(""); setComWardNo("") }
  const selectComSubDivision = (v: string) => { setComSubDivision(v); setComUlb(""); setComZone(""); setComWardNo("") }
  const selectComUlb = (v: string) => { setComUlb(v); setComZone(""); setComWardNo("") }
  const selectComZone = (v: string) => { setComZone(v); setComWardNo("") }

  // Industrial office cascading
  const indOfficeSubDivOptions = useMemo(() => getSubDivOptions(indOfficeDistrict), [indOfficeDistrict])
  const indOfficeUlbOptions = useMemo(() => getUlbOptions(indOfficeDistrict, indOfficeSubDivision), [indOfficeDistrict, indOfficeSubDivision])
  const indOfficeZoneOptions = useMemo(() => getZoneOptions(indOfficeDistrict, indOfficeSubDivision, indOfficeUlb), [indOfficeDistrict, indOfficeSubDivision, indOfficeUlb])
  const indOfficeWardOptions = useMemo(() => getWardOptions(indOfficeDistrict, indOfficeSubDivision, indOfficeUlb, indOfficeZone), [indOfficeDistrict, indOfficeSubDivision, indOfficeUlb, indOfficeZone])

  const selectIndOfficeDistrict = (v: string) => { setIndOfficeDistrict(v); setIndOfficeSubDivision(""); setIndOfficeUlb(""); setIndOfficeZone(""); setIndOfficeWardNo("") }
  const selectIndOfficeSubDivision = (v: string) => { setIndOfficeSubDivision(v); setIndOfficeUlb(""); setIndOfficeZone(""); setIndOfficeWardNo("") }
  const selectIndOfficeUlb = (v: string) => { setIndOfficeUlb(v); setIndOfficeZone(""); setIndOfficeWardNo("") }
  const selectIndOfficeZone = (v: string) => { setIndOfficeZone(v); setIndOfficeWardNo("") }

  const domAppId = "DOM0000001"
  const comAppId = "COM0000001"

  const handleOpenChange = (isOpen: boolean) => {
    if (!isOpen) setTimeout(() => setAppType(""), 200)
    onOpenChange(isOpen)
  }

  const titleMap: Record<string, string> = {
    domestic: "New Domestic Connection",
    commercial: "New Commercial Connection",
    industrial: "New Industrial Connection",
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        className={`p-0 overflow-hidden border-0 shadow-lg ${appType ? "sm:max-w-4xl" : "sm:max-w-md"} transition-all duration-300`}
        style={{ borderRadius: "4px" }}
      >
        <DialogHeader className="bg-[#0f5c75] p-4 flex flex-row items-center justify-between">
          <DialogTitle className="text-white text-lg font-semibold m-0 flex-1 text-center">
            {appType ? titleMap[appType] : "Select Application Type"}
          </DialogTitle>
        </DialogHeader>

        <div className={`overflow-y-auto ${appType ? "max-h-[75vh]" : ""}`}>
          <div className="p-6 space-y-6 bg-slate-50 dark:bg-slate-950">

            {/* Top Row: Mobile and App Type */}
            <div className={`grid gap-6 ${appType ? "md:grid-cols-2" : "grid-cols-1"}`}>
              <div className="space-y-2">
                <label className="text-[15px] font-bold text-slate-800 dark:text-slate-200">Mobile Number</label>
                <div className="flex w-full border border-slate-300 dark:border-slate-700 rounded overflow-hidden shadow-sm">
                  <div className="bg-[#0f5c75] flex items-center justify-center px-4 py-2.5">
                    <Phone className="w-5 h-5 text-white fill-white" />
                  </div>
                  <input
                    type="text"
                    value={mobileNumber}
                    readOnly
                    className="flex-1 bg-[#eaecf0] dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-4 py-2.5 text-[15px] outline-none"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[15px] font-bold text-slate-800 dark:text-slate-200">
                  Select Application Type <span className="text-red-500">*</span>
                </label>
                <div className="flex w-full border border-[#0f5c75] rounded overflow-hidden shadow-sm bg-white dark:bg-slate-900">
                  <div className="bg-[#0f5c75] flex items-center justify-center px-4 py-2.5 shrink-0">
                    <Filter className="w-5 h-5 text-white fill-white" />
                  </div>
                  <Select value={appType} onValueChange={setAppType}>
                    <SelectTrigger className="flex-1 border-0 shadow-none focus:ring-0 rounded-none bg-transparent">
                      <SelectValue placeholder="Select Application Type ..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="domestic">Domestic</SelectItem>
                      <SelectItem value="commercial">Commercial</SelectItem>
                      <SelectItem value="industrial">Industrial</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {/* ============================================================
                DOMESTIC FORM
            ============================================================ */}
            {appType === "domestic" && (
              <div className="mt-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
                <div className="text-sm text-red-500 font-medium pb-2 border-b">
                  Fields marked with (*) are mandatory.
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-5">
                  <div className="space-y-1.5">
                    <Label className="text-muted-foreground">Application No.</Label>
                    <Input value={domAppId} readOnly className="bg-muted font-medium" />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-muted-foreground">Connection Type</Label>
                    <Input value="Domestic" readOnly className="bg-muted font-medium" />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Name of Applicant <span className="text-red-500">*</span></Label>
                    <Input placeholder="Name of Applicant ..." />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Name of Father/Husband <span className="text-red-500">*</span></Label>
                    <Input placeholder="Name of Father/Husband ..." />
                  </div>
                  <div className="space-y-1.5">
                    <Label>District <span className="text-red-500">*</span></Label>
                    <Select value={domDistrict} onValueChange={selectDomDistrict}>
                      <SelectTrigger><SelectValue placeholder="Select District ..." /></SelectTrigger>
                      <SelectContent>{districtOptions.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Sub Division <span className="text-red-500">*</span></Label>
                    <Select value={domSubDivision} onValueChange={selectDomSubDivision} disabled={!domDistrict}>
                      <SelectTrigger><SelectValue placeholder="Select Sub Division ..." /></SelectTrigger>
                      <SelectContent>{domSubDivOptions.map(sd => <SelectItem key={sd} value={sd}>{sd}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label>ULB <span className="text-red-500">*</span></Label>
                    <Select value={domUlb} onValueChange={selectDomUlb} disabled={!domSubDivision}>
                      <SelectTrigger><SelectValue placeholder="Select ULB ..." /></SelectTrigger>
                      <SelectContent>{domUlbOptions.map(u => <SelectItem key={u} value={u}>{u}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Zone <span className="text-red-500">*</span></Label>
                    <Select value={domZone} onValueChange={selectDomZone} disabled={!domUlb}>
                      <SelectTrigger><SelectValue placeholder="Select Zone ..." /></SelectTrigger>
                      <SelectContent>{domZoneOptions.map(z => <SelectItem key={z} value={z}>{z}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Ward No. <span className="text-red-500">*</span></Label>
                    <Select value={domWardNo} onValueChange={setDomWardNo} disabled={!domZone}>
                      <SelectTrigger><SelectValue placeholder="Select Ward ..." /></SelectTrigger>
                      <SelectContent>{domWardOptions.map(w => <SelectItem key={w} value={w}>Ward No. {w}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Area <span className="text-red-500">*</span></Label>
                    <Input placeholder="Area ..." />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Pincode <span className="text-red-500">*</span></Label>
                    <Input placeholder="Enter Pincode ..." />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Holding No. / Property ID <span className="text-red-500">*</span></Label>
                    <Input placeholder="Enter Holding No. ..." />
                  </div>
                  <div className="space-y-1.5">
                    <Label>House No.</Label>
                    <Input placeholder="Enter House No. ..." />
                  </div>
                  <div className="space-y-1.5">
                    <Label>HAL Plot No.</Label>
                    <Input placeholder="Enter HAL Plot No. ..." />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Sabek Plot No.</Label>
                    <Input placeholder="Enter Sabek Plot No. ..." />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Aadhaar No <span className="text-red-500">*</span></Label>
                    <Input placeholder="Enter Aadhaar No ..." />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Ration Card No <span className="text-red-500">*</span></Label>
                    <Input placeholder="Enter Ration Card No ..." />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Mobile No.</Label>
                    <Input value={mobileNumber} readOnly className="bg-muted" />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Email</Label>
                    <Input type="email" placeholder="Email ..." />
                  </div>
                </div>

                <div className="pt-4 border-t">
                  <h3 className="text-lg font-semibold text-[#1a2f4c] dark:text-slate-200 mb-4">Plot Details</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-5">
                    <div className="space-y-1.5">
                      <Label>District <span className="text-red-500">*</span></Label>
                      <Select><SelectTrigger><SelectValue placeholder="Select District ..." /></SelectTrigger><SelectContent><SelectItem value="west-tripura">West Tripura</SelectItem></SelectContent></Select>
                    </div>
                    <div className="space-y-1.5">
                      <Label>Sub Division <span className="text-red-500">*</span></Label>
                      <Select><SelectTrigger><SelectValue placeholder="Select Sub Division ..." /></SelectTrigger><SelectContent><SelectItem value="sadar">Sadar</SelectItem></SelectContent></Select>
                    </div>
                    <div className="space-y-1.5">
                      <Label>Revenue Circle <span className="text-red-500">*</span></Label>
                      <Select><SelectTrigger><SelectValue placeholder="Select Revenue Circle ..." /></SelectTrigger><SelectContent><SelectItem value="circle-1">Circle 1</SelectItem></SelectContent></Select>
                    </div>
                    <div className="space-y-1.5">
                      <Label>Tehsil <span className="text-red-500">*</span></Label>
                      <Select><SelectTrigger><SelectValue placeholder="Select Tehsil ..." /></SelectTrigger><SelectContent><SelectItem value="tehsil-1">Tehsil 1</SelectItem></SelectContent></Select>
                    </div>
                    <div className="space-y-1.5">
                      <Label>Mouja <span className="text-red-500">*</span></Label>
                      <Select><SelectTrigger><SelectValue placeholder="Select Mouja ..." /></SelectTrigger><SelectContent><SelectItem value="mouja-1">Mouja 1</SelectItem></SelectContent></Select>
                    </div>
                    <div className="space-y-1.5">
                      <Label>Plot No. <span className="text-red-500">*</span></Label>
                      <Input placeholder="Enter Plot No. ..." />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Plot Owner Name <span className="text-red-500">*</span></Label>
                      <Input placeholder="Owner Name ..." />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Plot Owner Guardian Name <span className="text-red-500">*</span></Label>
                      <Input placeholder="Guardian Name ..." />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ============================================================
                COMMERCIAL FORM
            ============================================================ */}
            {appType === "commercial" && (
              <div className="mt-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
                <div className="text-sm text-red-500 font-medium pb-2 border-b">
                  Fields marked with (*) are mandatory.
                </div>

                {/* Application Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-5">
                  <div className="space-y-1.5">
                    <Label className="text-muted-foreground">Application No.</Label>
                    <Input value={comAppId} readOnly className="bg-muted font-medium" />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-muted-foreground">Connection Type</Label>
                    <Input value="Commercial" readOnly className="bg-muted font-medium" />
                  </div>
                </div>

                {/* Applicant Details */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-5">
                  <div className="space-y-1.5">
                    <Label>Name of Applicant <span className="text-red-500">*</span></Label>
                    <Input placeholder="Name of Applicant ..." />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Name of Father/Husband <span className="text-red-500">*</span></Label>
                    <Input placeholder="Name of Father/Husband ..." />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Trade Licence No. <span className="text-red-500">*</span></Label>
                    <Input placeholder="Enter Trade Licence No. ..." />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Aadhaar No</Label>
                    <Input placeholder="Enter Aadhaar No ..." />
                  </div>
                </div>

                {/* Contact Details */}
                <div className="pt-4 border-t">
                  <h3 className="text-base font-semibold text-[#1a2f4c] dark:text-slate-200 mb-4">Contact Details</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-5">
                    <div className="space-y-1.5">
                      <Label>Email <span className="text-red-500">*</span></Label>
                      <Input type="email" placeholder="Email ..." />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Mobile No.</Label>
                      <Input value={mobileNumber} readOnly className="bg-muted" />
                    </div>
                  </div>
                </div>

                {/* Office Details */}
                <div className="pt-4 border-t">
                  <h3 className="text-base font-semibold text-[#1a2f4c] dark:text-slate-200 mb-4">Office Details</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-5">
                    <div className="space-y-1.5">
                      <Label>Office Name <span className="text-red-500">*</span></Label>
                      <Input placeholder="Office Name ..." />
                    </div>
                    <div className="space-y-1.5">
                      <Label>District <span className="text-red-500">*</span></Label>
                      <Select value={comDistrict} onValueChange={selectComDistrict}>
                        <SelectTrigger><SelectValue placeholder="Select District ..." /></SelectTrigger>
                        <SelectContent>{districtOptions.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1.5">
                      <Label>Sub Division <span className="text-red-500">*</span></Label>
                      <Select value={comSubDivision} onValueChange={selectComSubDivision} disabled={!comDistrict}>
                        <SelectTrigger><SelectValue placeholder="Select Sub Division ..." /></SelectTrigger>
                        <SelectContent>{comSubDivOptions.map(sd => <SelectItem key={sd} value={sd}>{sd}</SelectItem>)}</SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1.5">
                      <Label>ULB <span className="text-red-500">*</span></Label>
                      <Select value={comUlb} onValueChange={selectComUlb} disabled={!comSubDivision}>
                        <SelectTrigger><SelectValue placeholder="Select ULB ..." /></SelectTrigger>
                        <SelectContent>{comUlbOptions.map(u => <SelectItem key={u} value={u}>{u}</SelectItem>)}</SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1.5">
                      <Label>Zone <span className="text-red-500">*</span></Label>
                      <Select value={comZone} onValueChange={selectComZone} disabled={!comUlb}>
                        <SelectTrigger><SelectValue placeholder="Select Zone ..." /></SelectTrigger>
                        <SelectContent>{comZoneOptions.map(z => <SelectItem key={z} value={z}>{z}</SelectItem>)}</SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1.5">
                      <Label>Ward No. <span className="text-red-500">*</span></Label>
                      <Select value={comWardNo} onValueChange={setComWardNo} disabled={!comZone}>
                        <SelectTrigger><SelectValue placeholder="Select Ward ..." /></SelectTrigger>
                        <SelectContent>{comWardOptions.map(w => <SelectItem key={w} value={w}>Ward No. {w}</SelectItem>)}</SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1.5">
                      <Label>Holding No. / Property ID <span className="text-red-500">*</span></Label>
                      <Input placeholder="Enter Holding No. ..." />
                    </div>
                    <div className="space-y-1.5">
                      <Label>House No.</Label>
                      <Input placeholder="Enter House No. ..." />
                    </div>
                    <div className="space-y-1.5">
                      <Label>HAL Plot No.</Label>
                      <Input placeholder="Enter HAL Plot No. ..." />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Sabek Plot No.</Label>
                      <Input placeholder="Enter Sabek Plot No. ..." />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Area <span className="text-red-500">*</span></Label>
                      <Input placeholder="Area ..." />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Pincode <span className="text-red-500">*</span></Label>
                      <Input placeholder="Enter Pincode ..." />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Build-Up Area <span className="text-red-500">*</span></Label>
                      <Input placeholder="Enter Build-Up Area ..." />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Property Type <span className="text-red-500">*</span></Label>
                      <Select>
                        <SelectTrigger><SelectValue placeholder="Select Property Type ..." /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="owned">Owned</SelectItem>
                          <SelectItem value="rented">Rented</SelectItem>
                          <SelectItem value="leased">Leased</SelectItem>
                          <SelectItem value="government">Government</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>

                {/* Plot Details */}
                <div className="pt-4 border-t">
                  <h3 className="text-base font-semibold text-[#1a2f4c] dark:text-slate-200 mb-4">Plot Details</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-5">
                    <div className="space-y-1.5">
                      <Label>District <span className="text-red-500">*</span></Label>
                      <Select><SelectTrigger><SelectValue placeholder="Select District ..." /></SelectTrigger><SelectContent><SelectItem value="west-tripura">West Tripura</SelectItem></SelectContent></Select>
                    </div>
                    <div className="space-y-1.5">
                      <Label>Sub Division <span className="text-red-500">*</span></Label>
                      <Select><SelectTrigger><SelectValue placeholder="Select Sub Division ..." /></SelectTrigger><SelectContent><SelectItem value="sadar">Sadar</SelectItem></SelectContent></Select>
                    </div>
                    <div className="space-y-1.5">
                      <Label>Revenue Circle <span className="text-red-500">*</span></Label>
                      <Select><SelectTrigger><SelectValue placeholder="Select Revenue Circle ..." /></SelectTrigger><SelectContent><SelectItem value="circle-1">Circle 1</SelectItem></SelectContent></Select>
                    </div>
                    <div className="space-y-1.5">
                      <Label>Tehsil <span className="text-red-500">*</span></Label>
                      <Select><SelectTrigger><SelectValue placeholder="Select Tehsil ..." /></SelectTrigger><SelectContent><SelectItem value="tehsil-1">Tehsil 1</SelectItem></SelectContent></Select>
                    </div>
                    <div className="space-y-1.5">
                      <Label>Mouja <span className="text-red-500">*</span></Label>
                      <Select><SelectTrigger><SelectValue placeholder="Select Mouja ..." /></SelectTrigger><SelectContent><SelectItem value="mouja-1">Mouja 1</SelectItem></SelectContent></Select>
                    </div>
                    <div className="space-y-1.5">
                      <Label>Plot No. <span className="text-red-500">*</span></Label>
                      <Input placeholder="Enter Plot No. ..." />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Plot Owner Name <span className="text-red-500">*</span></Label>
                      <Input placeholder="Owner Name ..." />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Plot Owner Guardian Name <span className="text-red-500">*</span></Label>
                      <Input placeholder="Guardian Name ..." />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ============================================================
                INDUSTRIAL FORM
            ============================================================ */}
            {appType === "industrial" && (
              <div className="mt-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
                <div className="text-sm text-red-500 font-medium pb-2 border-b">
                  Fields marked with (*) are mandatory.
                </div>

                {/* Application Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-5">
                  <div className="space-y-1.5">
                    <Label className="text-muted-foreground">Application No.</Label>
                    <Input value={indAppId} readOnly className="bg-muted font-medium" />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-muted-foreground">Connection Type</Label>
                    <Input value="Industrial" readOnly className="bg-muted font-medium" />
                  </div>
                </div>

                {/* Company Details */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-5">
                  <div className="space-y-1.5">
                    <Label>Name of Company / Proprietorship <span className="text-red-500">*</span></Label>
                    <Input placeholder="Company / Proprietorship Name ..." value={indCompanyName} onChange={e => setIndCompanyName(e.target.value)} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Registration No. <span className="text-red-500">*</span></Label>
                    <Input placeholder="Registration No. ..." value={indRegistrationNo} onChange={e => setIndRegistrationNo(e.target.value)} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Company ID No. <span className="text-red-500">*</span></Label>
                    <Input placeholder="Company ID No. ..." value={indCompanyIdNo} onChange={e => setIndCompanyIdNo(e.target.value)} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Trade Licence No. <span className="text-red-500">*</span></Label>
                    <Input placeholder="Trade Licence No. ..." value={indTradeLicenceNo} onChange={e => setIndTradeLicenceNo(e.target.value)} />
                  </div>
                </div>

                {/* Contact Details */}
                <div className="pt-4 border-t">
                  <h3 className="text-base font-semibold text-[#1a2f4c] dark:text-slate-200 mb-4">Contact Details</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-5">
                    <div className="space-y-1.5">
                      <Label>Email <span className="text-red-500">*</span></Label>
                      <Input type="email" placeholder="Email ..." value={indEmail} onChange={e => setIndEmail(e.target.value)} />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Mobile No.</Label>
                      <Input value={mobileNumber} readOnly className="bg-muted" />
                    </div>
                  </div>
                </div>

                {/* Office Details */}
                <div className="pt-4 border-t">
                  <h3 className="text-base font-semibold text-[#1a2f4c] dark:text-slate-200 mb-4">Office Details</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-5">
                    <div className="space-y-1.5">
                      <Label>Office Name <span className="text-red-500">*</span></Label>
                      <Input placeholder="Office Name ..." value={indOfficeName} onChange={e => setIndOfficeName(e.target.value)} />
                    </div>
                    <div className="space-y-1.5">
                      <Label>District <span className="text-red-500">*</span></Label>
                      <Select value={indOfficeDistrict} onValueChange={selectIndOfficeDistrict}>
                        <SelectTrigger><SelectValue placeholder="Select District ..." /></SelectTrigger>
                        <SelectContent>{districtOptions.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1.5">
                      <Label>Sub Division <span className="text-red-500">*</span></Label>
                      <Select value={indOfficeSubDivision} onValueChange={selectIndOfficeSubDivision} disabled={!indOfficeDistrict}>
                        <SelectTrigger><SelectValue placeholder="Select Sub Division ..." /></SelectTrigger>
                        <SelectContent>{indOfficeSubDivOptions.map(sd => <SelectItem key={sd} value={sd}>{sd}</SelectItem>)}</SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1.5">
                      <Label>ULB <span className="text-red-500">*</span></Label>
                      <Select value={indOfficeUlb} onValueChange={selectIndOfficeUlb} disabled={!indOfficeSubDivision}>
                        <SelectTrigger><SelectValue placeholder="Select ULB ..." /></SelectTrigger>
                        <SelectContent>{indOfficeUlbOptions.map(u => <SelectItem key={u} value={u}>{u}</SelectItem>)}</SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1.5">
                      <Label>Zone <span className="text-red-500">*</span></Label>
                      <Select value={indOfficeZone} onValueChange={selectIndOfficeZone} disabled={!indOfficeUlb}>
                        <SelectTrigger><SelectValue placeholder="Select Zone ..." /></SelectTrigger>
                        <SelectContent>{indOfficeZoneOptions.map(z => <SelectItem key={z} value={z}>{z}</SelectItem>)}</SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1.5">
                      <Label>Ward No. <span className="text-red-500">*</span></Label>
                      <Select value={indOfficeWardNo} onValueChange={setIndOfficeWardNo} disabled={!indOfficeZone}>
                        <SelectTrigger><SelectValue placeholder="Select Ward ..." /></SelectTrigger>
                        <SelectContent>{indOfficeWardOptions.map(w => <SelectItem key={w} value={w}>Ward No. {w}</SelectItem>)}</SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1.5">
                      <Label>Holding No. / Property ID <span className="text-red-500">*</span></Label>
                      <Input placeholder="Holding No. / Property ID ..." value={indOfficeHoldingNo} onChange={e => setIndOfficeHoldingNo(e.target.value)} />
                    </div>
                    <div className="space-y-1.5">
                      <Label>House No.</Label>
                      <Input placeholder="House No. ..." value={indOfficeHouseNo} onChange={e => setIndOfficeHouseNo(e.target.value)} />
                    </div>
                    <div className="space-y-1.5">
                      <Label>HAL Plot No.</Label>
                      <Input placeholder="HAL Plot No. ..." value={indOfficeHalPlotNo} onChange={e => setIndOfficeHalPlotNo(e.target.value)} />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Sabek Plot No.</Label>
                      <Input placeholder="Sabek Plot No. ..." value={indOfficeSabekPlotNo} onChange={e => setIndOfficeSabekPlotNo(e.target.value)} />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Area <span className="text-red-500">*</span></Label>
                      <Input placeholder="Area ..." value={indOfficeArea} onChange={e => setIndOfficeArea(e.target.value)} />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Pincode <span className="text-red-500">*</span></Label>
                      <Input placeholder="Pincode ..." inputMode="numeric" maxLength={6} value={indOfficePincode} onChange={e => setIndOfficePincode(e.target.value.replace(/\D/g, ""))} />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Build-Up Area <span className="text-red-500">*</span></Label>
                      <Input placeholder="Build-Up Area (sq. ft.) ..." value={indBuildUpArea} onChange={e => setIndBuildUpArea(e.target.value)} />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Property Type <span className="text-red-500">*</span></Label>
                      <Select value={indPropertyType} onValueChange={setIndPropertyType}>
                        <SelectTrigger><SelectValue placeholder="Select Property Type ..." /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="owned">Owned</SelectItem>
                          <SelectItem value="rented">Rented</SelectItem>
                          <SelectItem value="leased">Leased</SelectItem>
                          <SelectItem value="government">Government</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>

                {/* Plot Details */}
                <div className="pt-4 border-t">
                  <h3 className="text-base font-semibold text-[#1a2f4c] dark:text-slate-200 mb-4">Plot Details</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-5">
                    <div className="space-y-1.5">
                      <Label>District <span className="text-red-500">*</span></Label>
                      <Input placeholder="District ..." value={indPlotDistrict} onChange={e => setIndPlotDistrict(e.target.value)} />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Sub Division <span className="text-red-500">*</span></Label>
                      <Input placeholder="Sub Division ..." value={indPlotSubDivision} onChange={e => setIndPlotSubDivision(e.target.value)} />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Revenue Circle <span className="text-red-500">*</span></Label>
                      <Input placeholder="Revenue Circle ..." value={indPlotRevenueCircle} onChange={e => setIndPlotRevenueCircle(e.target.value)} />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Tehsil <span className="text-red-500">*</span></Label>
                      <Input placeholder="Tehsil ..." value={indPlotTehsil} onChange={e => setIndPlotTehsil(e.target.value)} />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Mouja <span className="text-red-500">*</span></Label>
                      <Input placeholder="Mouja ..." value={indPlotMouja} onChange={e => setIndPlotMouja(e.target.value)} />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Plot No. <span className="text-red-500">*</span></Label>
                      <Input placeholder="Plot No. ..." value={indPlotNo} onChange={e => setIndPlotNo(e.target.value)} />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Plot Owner Name <span className="text-red-500">*</span></Label>
                      <Input placeholder="Owner Name ..." value={indPlotOwnerName} onChange={e => setIndPlotOwnerName(e.target.value)} />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Plot Owner Guardian Name <span className="text-red-500">*</span></Label>
                      <Input placeholder="Guardian Name ..." value={indPlotOwnerGuardianName} onChange={e => setIndPlotOwnerGuardianName(e.target.value)} />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Submit Actions */}
            {(appType === "domestic" || appType === "commercial" || appType === "industrial") && (
              <DialogFooter className="border-t pt-4 mt-8 flex sm:justify-end gap-2">
                <Button variant="outline" onClick={() => handleOpenChange(false)}>Cancel</Button>
                <Button className="bg-[#0f5c75] hover:bg-[#0a3d50] text-white">Submit Application</Button>
              </DialogFooter>
            )}

          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
