/* eslint-disable no-unused-expressions */
import Client from '../client.js'
import { defaultWorkspaceId, getProjectByName, getProjectById, appName, displayTimeEntry } from '../utils.js'
import dayjs from 'dayjs'
import customParseFormat from 'dayjs/plugin/customParseFormat.js'
import debugClient from 'debug'
import utc from 'dayjs/plugin/utc.js'
import timezone from 'dayjs/plugin/timezone.js'
import yargs from 'yargs'
dayjs.extend(utc)
dayjs.extend(timezone)
dayjs.extend(customParseFormat)

const debug = debugClient('toggl-cli-edit');

export const command = 'edit'
export const desc = 'Edits the current running time entry. Only updating the time is supported and the time must be parsable by dayjs, e.g. 4:50PM or \'12:00 AM\'.'

export const builder = {
  d: { alias: ['description'], describe: 'Time entry name', type: 'string:' },
  p: { alias: ['projectId', 'project'], describe: 'The case insensitive project name or project id.', type: 'string', demandOption: false },
  s: { alias: ['start', 'startTime'], describe: 'The start time for the task, e.g. 13:00 12:45AM.', type: 'string', demandOption: false },
  e: { alias: ['end', 'endTime'], describe: 'The end time for the task, e.g. 13:00 12:45AM.', type: 'string', demandOption: false }
}

function parseEditTime (value, option) {
  if (value === undefined) return

  const input = typeof value === 'string' ? value.trim() : ''
  const clock = input.toUpperCase().replace(/\s+([AP]M)$/, '$1')
  const time = dayjs(clock, ['H:mm', 'HH:mm', 'h:mmA', 'hh:mmA'], true)
  if (time.isValid()) return time

  // Limit date parsing to full dates. Day.js accepts a lone hour as a date.
  const datePart = input.slice(0, 10)
  const timePart = input.slice(10)
  const isoTime = /^[T ]([01]\d|2[0-3]):[0-5]\d(:[0-5]\d(\.\d+)?)?(Z|[+-]\d{2}:?\d{2})?$/
  if (dayjs(datePart, 'YYYY-MM-DD', true).isValid() && (!timePart || isoTime.test(timePart))) {
    const date = dayjs(input)
    if (date.isValid()) return date
  }

  throw new Error(`Invalid ${option} time. Use 13:00, 4:50PM or an ISO timestamp.`)
}

export const handler = async function (argv) {
  const startTime = parseEditTime(argv.startTime, '--start')
  const endTime = parseEditTime(argv.endTime, '--end')
  if (!(argv.d || argv.p || startTime || endTime)) {
    console.error('At least one option must be provided, description, project, start or end')
    yargs().help()
    yargs().exit(1, new Error('At least one option must be provided, description, project, start or end'))
  }
  const client = await Client()
  const currentTimeEntry = await client.timeEntries.current()
  debug(currentTimeEntry)
  const params = {}

  params.workspace_id = +defaultWorkspaceId
  let project
  if (argv.projectId) {
    if (isNaN(argv.projectId)) {
      project = await getProjectByName(params.workspace_id, argv.projectId)
    } else {
      project = await getProjectById(params.workspace_id, argv.projectId)
    }
  }

  params.created_with = appName
  project ? params.project_id = +project.id : undefined
  startTime ? params.start = startTime.toISOString() : undefined
  endTime ? params.stop = endTime.toISOString() : undefined
  if (startTime || endTime) {
    const startTimeUnix = (startTime || dayjs(currentTimeEntry.start)).unix()
    const endTimeUnix = (endTime || dayjs(currentTimeEntry.end) || dayjs()).unix()
    let duration = endTimeUnix - startTimeUnix
    duration = endTime ? duration : startTimeUnix * -1
    params.duration = duration
  }
  argv.description ? params.description = argv.description : undefined
  debug(params)
  const timeEntry = await client.timeEntries.update(currentTimeEntry.id, params)
  await displayTimeEntry(timeEntry)
}
