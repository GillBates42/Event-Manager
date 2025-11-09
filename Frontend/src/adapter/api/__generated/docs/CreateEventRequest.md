# CreateEventRequest


## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**title** | **string** |  | [default to undefined]
**description** | **string** |  | [default to undefined]
**location** | **string** |  | [default to undefined]
**imageUrl** | **string** |  | [default to undefined]
**startDatetime** | **string** |  | [default to undefined]
**endDatetime** | **string** |  | [optional] [default to undefined]
**tags** | [**Array&lt;TagInput&gt;**](TagInput.md) |  | [optional] [default to undefined]
**participants** | [**Array&lt;ParticipantInput&gt;**](ParticipantInput.md) |  | [optional] [default to undefined]

## Example

```typescript
import { CreateEventRequest } from './api';

const instance: CreateEventRequest = {
    title,
    description,
    location,
    imageUrl,
    startDatetime,
    endDatetime,
    tags,
    participants,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
